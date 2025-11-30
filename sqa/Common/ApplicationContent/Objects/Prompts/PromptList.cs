using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Text;
using System.Text.RegularExpressions;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[DifferenceDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class PromptList	: IList<Prompt>, IEquatable<PromptList>
	{
		#region Constants
		public const char EndOfLineSymbol			= '\u00B6';	// ¶
		public const char StartOfFunctionDataSymbol	= '\u2995';	// ⦕
		public const char EndOfFunctionDataSymbol	= '\u2996';	// ⦖
		public const char StartOfDefinitionSymbol	= '[';
		public const char EndOfDefinitionSymbol		= ']';
		#endregion
		#region Fields
		private	List<Prompt>			_List				= new List<Prompt>();
		#endregion
		#region Properties
		[JsonProperty]
		public	bool					IsMarked											{ get; set; }

		[JsonProperty]
		private IList<Prompt>			List												{ get { return _List; } }

		[DifferenceDetector]
		[JsonProperty]
		public	string					Grammar												{ get; set; }

		[DifferenceDetector]
		[JsonIgnore]
		public string					Text
		{
			get
			{
				StringBuilder	text	= new StringBuilder();

				foreach(Prompt prompt in _List)
					text.Append(prompt.PromptText);

				return text.ToString();
			}
		}
		#endregion
		#region Methods
		private void CheckArgument(Prompt item)
		{
			if(item is MarkedVariablePrompt)
				throw new ArgumentException("Can't add MarkedPrompts");
		}

		public void Mark(Application application)
		{
			if(!this.IsMarked)
			{
				PromptMarker	pm	= new PromptMarker(application);

				foreach(Prompt prompt in this._List)
					pm.Append(prompt);

				pm.Close();

				this._List.Clear();
				foreach(MarkedPrompt mark in pm.Marked)
				{
					if(mark is MarkedVariablePrompt)
						(mark as MarkedVariablePrompt).GenerateBindings(application);
					else
					if(mark is MarkedStaticPrompt)
						(mark as MarkedStaticPrompt).GenerateBindings(application);
					this._List.Add(mark);
				}
				this.IsMarked	= true;
			}
		}

		public	void Unmark()
		{
			if(this.IsMarked)
			{
				List<UnmarkedPrompt>		unmarked			= new List<UnmarkedPrompt>();

				foreach(MarkedPrompt prompt in this._List)
				{
					if(prompt is MarkedPromptComposite)
					{
						foreach(Fragment fragment in (prompt as MarkedPromptComposite).Fragments)
						{
							if(fragment is TextFragment)
							{
								unmarked.Add(new StaticPrompt((fragment as TextFragment).Text));
							}
							else
							if(fragment is DefinitionFragment)
							{
								var df = fragment as DefinitionFragment;

								unmarked.Add(new DynamicPrompt((fragment as DefinitionFragment).Definition, df.SpokenAs, df.Functions));
							}
						}
					}
					else
					if(prompt is MarkedNonSpokenPrompt)
						unmarked.Add(new StaticPrompt((prompt as MarkedNonSpokenPrompt).Text));
					else
					if(prompt is MarkedLineBreak)
						unmarked.Add(new LineBreak());
				}

				this._List.Clear();
				foreach(UnmarkedPrompt unmark in unmarked)
				{
					this._List.Add(unmark);
				}
				this.IsMarked	= false;
			}
		}

		public List<Prompt> GetAll()
		{
			return _List;
		}

		public	void Unbind()
		{
			if(this.IsMarked)
			{
				foreach(MarkedPrompt prompt in this._List)
				{
					if(prompt is MarkedPromptBindable)
					{
						(prompt as MarkedPromptBindable).Unbind();
					}
				}
			}
		}

		public	void Visit(Action<Prompt> prompt)
		{
			foreach(Prompt p in this.List)
				prompt?.Invoke(p);
		}

		private class Permutations
		{
			public Permutations()
			{
				this.List	= new List<StringBuilder> { new StringBuilder() };
			}

			private List<StringBuilder>	List	 { get; set; }

			public	void Append(string text)
			{
				foreach(StringBuilder sb in this.List)
					sb.Append(text);
			}

			public	void Append(string name, Dictionary<string, Definition> definitions)
			{
				string	key		= name.ToLower();

				if(definitions.ContainsKey(key))
				{
					Definition	definition	= definitions[key];

					if(definition is Alternation)
						this.Append(name, (definition as Alternation).Mappings.Values);
					else
					if(definition is Constant)
						this.Append((definition as Constant).Value);
					else
					if(definition is Variable)
						this.Append(name, (definition as Variable).ValueOptions);
					else
						this.Append(name);
				}
				else
					this.Append(name);
			}

			private	void Append(string name, IEnumerable<String> e)
			{
				List<string>	current	= new List<string>();
				foreach(StringBuilder sb in this.List)
					current.Add(sb.ToString());

				this.Append(name);
				foreach(string s in e)
				{
					foreach(string c in current)
						this.List.Add(new StringBuilder(c).Append(s));
				}
			}

			public List<string> Result()
			{
				List<string>	result	= new List<string>();

				foreach(StringBuilder sb in this.List)
				{
					string	s	= sb.ToString();

					if(!result.Contains(s))
						result.Add(s);
				}

				return result;
			}
		}

		public List<string> PermutedText(Dictionary<string, Definition> definitions)
		{
			Permutations	permute	= new Permutations();

			foreach(Prompt p in this._List)
			{
				if(p is StaticPrompt)
					permute.Append((p as StaticPrompt).Text);
				else
				if(p is DynamicPrompt)
					permute.Append((p as DynamicPrompt).Definition, definitions);
				else
				if(p is LineBreak || p is MarkedLineBreak)
					permute.Append(EndOfLineSymbol.ToString());
				else
				if(p is MarkedPromptComposite)
				{
					MarkedPromptComposite	mpc	= p as MarkedPromptComposite;

					foreach(Fragment f in mpc.Fragments)
					{
						if(f is TextFragment)
							permute.Append((f as TextFragment).Text);
						else
						if(f is DefinitionFragment)
							permute.Append((f as DefinitionFragment).Definition, definitions);
						else
							throw new Exception("Unknown fragment type");
					}
				}
				else
				if(p is MarkedNonSpokenPrompt)
					permute.Append((p as MarkedNonSpokenPrompt).Text);
				else
					throw new Exception("Unknown prompt type");
			}

			return permute.Result();
		}

		public List<string> PermutedBoundText(Dictionary<string, Definition> definitions)
		{
			List<string>	results	= new List<string>();

			foreach(Prompt p in this._List)
			{
				if(p is MarkedPromptBindable)
				{
					MarkedPromptBindable	mpb	= p as MarkedPromptBindable;

					foreach(PromptBinding pb in mpb.Bindings.Values)
					{
						if(pb.BoundAudioPrompt != null)
							results.Add(pb.PromptText);
					}
				}
			}

			return results;
		}

		/// <summary>
		/// Builds a list of all Definition Names found in this Prompt
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="source">The object that hosts this PromptList and is identified as the source for
		/// UniqueDefinitionNames.Filter</param>
		public virtual void	ScanDefinitions(UniqueDefinitionNames foundNames, object source)
		{
			foreach (var item in this._List)
				item.ScanDefinitions(foundNames, source);
		}

		/// <summary>
		/// Returns a string representing the results where all dynamicPrompts have their definitions replaced with values.
		/// </summary>
		/// <param name="resolver"></param>
		/// <returns></returns>
		/// <exception cref="CouldNotResolveDefinitionException"></exception>
		public string Display(DefinitionResolver resolver)
		{
			StringBuilder sb = new StringBuilder();
			foreach (var item in this._List)
				sb.Append(item.Display(resolver));

			return sb.ToString();
		}

		public void SetText(string value)
		{
			if(this.IsMarked)
				throw new ArgumentException("Not supported on marked prompts");

			string captured	= String.Empty;
			Regex re = new Regex(@"((\r\n)|(\n\r)|\n|\r|‖)", RegexOptions.IgnoreCase);
			value		= re.Replace(value, EndOfLineSymbol.ToString());
			this._List = new List<Prompt>();

			for(int i = 0; i < value.Length; ++i)
			{
				char c = value[i];

				if(c == StartOfDefinitionSymbol)
				{
					if(captured != String.Empty)
						this._List.Add(new StaticPrompt(captured));

					captured	= String.Empty;
					for(++i; i < value.Length; ++i)
					{
						c = value[i];

						if(c == StartOfFunctionDataSymbol)
						{
							captured	+= c;
							for(++i; i < value.Length; ++i)
							{
								c		 = value[i];
								captured	+= c;

								if(c == EndOfFunctionDataSymbol) break;
							}
						}
						else
						if(c == EndOfDefinitionSymbol)
							break;
						else
							captured += c;
					}

					if(captured != String.Empty)
					{
						this._List.Add(new DynamicPrompt(captured));
						captured = String.Empty;
					}
				}
				else
				if(c == EndOfLineSymbol)
				{
					if(captured != String.Empty)
						this._List.Add(new StaticPrompt(captured));
					this._List.Add(new LineBreak());
					captured = String.Empty;
				}
				else
					captured += c;
			}

			if(captured != String.Empty)
				this._List.Add(new StaticPrompt(captured));
		}
		#endregion
		#region IList Implementation
		public int IndexOf(Prompt item)
		{
			return this._List.IndexOf(item);
		}

		public void Insert(int index, Prompt item)
		{
			if(this.IsMarked) throw new InvalidOperationException();
			this._List.Insert(index, item);
		}

		public void RemoveAt(int index)
		{
			if(this.IsMarked) throw new InvalidOperationException();
			this._List.RemoveAt(index);
		}

		public Prompt this[int index]
		{
			get
			{
				return this._List[index];
			}
			set
			{
				if(this.IsMarked) throw new InvalidOperationException();
				CheckArgument(value);
				this._List[index] = value;
			}
		}

		public void Add(Prompt item)
		{
			if(this.IsMarked) throw new InvalidOperationException();
			this._List.Add(item);
		}

		public void Clear()
		{
			if(this.IsMarked) throw new InvalidOperationException();
			this._List.Clear();
		}

		public bool Contains(Prompt item)
		{
			return this._List.Contains(item);
		}

		public void CopyTo(Prompt[] array, int arrayIndex)
		{
			this._List.CopyTo(array, arrayIndex);
		}

		public int Count
		{
			get { return this._List.Count; }
		}

		public bool IsReadOnly
		{
			get { return this.IsMarked; }
		}

		public bool Remove(Prompt item)
		{
			if(this.IsMarked) throw new InvalidOperationException();
			return this._List.Remove(item);
		}

		public IEnumerator<Prompt> GetEnumerator()
		{
			return this._List.GetEnumerator();
		}

		IEnumerator IEnumerable.GetEnumerator()
		{
			return this._List.GetEnumerator();
		}
		#endregion
		#region IEquatable
		public bool Equals(PromptList other)
		{
			return
			(other != null								) &&
			(_List.EqualsList(other._List)				) ;
		}
		#endregion
	}
}
