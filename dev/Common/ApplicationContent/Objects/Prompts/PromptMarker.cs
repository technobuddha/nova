using System.Collections.Generic;
using System.Diagnostics;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	/// Splits the paragraph into marked prompts
	///
	/// The unmarked prompts are split into sentences and definitions, and combined using the following rules:
	/// 1. A line break is never combined.
	/// 2. Dynamic variables can only combine with other dynamic variables, or punctuation-only sentences.
	/// 3. Two sentences based on the same variables, or two sentences based on no variables can combine.
	/// 4. **OBSOLETE- ABANDONED** Sentences of less than 3 words can combine with sentences based on variables.
	/// 5. The maximum number of words per prompt is 100, if more the promt will end at the end of that sentence.
	/// 6. Always separate sentences that have alternations in them from those that didn't.
	/// Additionally, consecutive sentences with alternations are to be separated if they rely on
	/// different alternations and to be kept together if the alternations rely on the same set of variables.
	/// </summary>
	///
	internal class PromptMarker
	{
		#region Builder
		private	abstract class Builder
		{
			#region VariableInfo
			private class VariableInfo
			{
				public VariableInfo(string variableName, SpokenAs? spokenAs, List<Function> functions)
				{
					this.variableName	= variableName;
					this.spokenAs		= spokenAs;
					this.functions		= functions;
				}
				public	string			variableName;
				public	SpokenAs?		spokenAs;
				public	List<Function>	functions;
			}
			#endregion VariableInfo

			#region Constructor
			public	Builder()
			{
				this.Fragments	= new List<Fragment>();
				this.Variables	= new List<string>();
				this.Clear();
			}
			#endregion

			#region Properties
			public	List<Fragment>		Fragments		{ get; protected set; }
			public	int					WordCount		{ get; protected set; }
			public	bool				IsSentence		{ get; protected set; }
			public	bool				IsSpoken		{ get; protected set; }
			public	bool				IsLineBreak		{ get; protected set; }
			public	bool				IsPunctuation	{ get; protected set; }
			public	bool				IsSeparate		{ get; protected set; }

			/// <summary>
			/// For rule: always separate sentences that have alternations in them from those that didn't.
			/// </summary>
			public	bool				HasAlternation { get; protected set; }

			public	List<string>		Variables		{ get; protected set; }

			public	bool				IsEmpty			{ get { return (!this.IsLineBreak && this.Fragments.Count == 0); } }
			#endregion

			#region Methods
			public	void				Clear()
			{
				this.Fragments		= new List<Fragment>();
				this.WordCount		= 0;
				this.IsSentence		= false;
				this.IsSpoken		= false;
				this.IsLineBreak	= false;
				this.IsPunctuation	= false;
				this.IsSeparate		= false;
				this.HasAlternation = false;
				this.Variables		= new List<string>();
			}
			#endregion
		}
		#endregion
		#region NextBuilder
		private	class NextBuilder: Builder
		{
			#region Constructor
			public	NextBuilder()
				:base()
			{
			}
			#endregion

			#region Methods
			public	void	Append(string text)
			{
				this.WordCount		+= text.WordCount();
				this.IsSentence		 = text.IsSentence();
				this.IsPunctuation	 = text.IsPunctuation() && (this.Fragments.Count == 0 || this.IsPunctuation);

				this.Fragments.Add(new TextFragment(text));
			}

			public	void	Append(Alternation alternation, SpokenAs? spokenAs, List<Function> functions)
			{
				this.WordCount		+= 1;
				this.IsSentence		 = false;
				this.IsPunctuation	 = false;

				if((alternation.SpokenAs.HasValue && alternation.SpokenAs != SpokenAs.UNKNOWN) || (spokenAs.HasValue && spokenAs != SpokenAs.UNKNOWN))
				{
					this.IsSpoken		 = true;
				}
				else
				{
					this.HasAlternation  = true;

					if(!this.Variables.Contains(alternation.VariableName))
						this.Variables.Add(alternation.VariableName);
				}

				this.Fragments.Add(new DefinitionFragment(alternation.Name, spokenAs, functions));
			}

			public	void	Append(Constant constant, SpokenAs? spokenAs, List<Function> functions)
			{
				Debug.Assert(this.Fragments.Count == 0, "Adding a constant to an existing prompt");

				this.WordCount		+= constant.Value.WordCount();
				this.IsSeparate		 = true;

				if((constant.SpokenAs.HasValue && constant.SpokenAs != SpokenAs.UNKNOWN) || (spokenAs.HasValue && spokenAs != SpokenAs.UNKNOWN))
					this.IsSpoken	= true;

				this.Fragments.Add(new DefinitionFragment(constant.Name, spokenAs, functions));
			}

			public	void	Append(DefinitionList definitionList, SpokenAs? spokenAs, List<Function> functions)
			{
				this.WordCount		+= 1;
				this.IsSentence		 = false;
				this.IsPunctuation	 = false;
				this.IsSpoken		 = true;

				this.Fragments.Add(new DefinitionFragment(definitionList.Name, spokenAs, functions));
			}

			public	void	Append(PromptBuilder builder, SpokenAs? spokenAs, List<Function> functions)
			{
				Debug.Assert(this.Fragments.Count == 0, "Adding a prompt builder to an existing prompt");

				this.IsSeparate		 = true;
				this.IsSpoken		 = true;

				this.Fragments.Add(new DefinitionFragment(builder.Name, spokenAs, functions));
			}

			public	void	Append(Parameter parameter, SpokenAs? spokenAs, List<Function> functions)
			{
				this.WordCount		+= 1;
				this.IsSentence		 = false;
				this.IsPunctuation	 = false;
				this.IsSpoken		 = true;

				this.Fragments.Add(new DefinitionFragment(parameter.Name, spokenAs, functions));
			}

			public	void	Append(Schedule schedule, SpokenAs? spokenAs, List<Function> functions)
			{
				this.WordCount		+= 0;
				this.IsSentence		 = false;
				this.IsPunctuation	 = false;
				this.IsSpoken		 = true;

				this.Fragments.Add(new DefinitionFragment(schedule.Name, spokenAs, functions));
			}

			public	void	Append(Synthesized synthesized, SpokenAs? spokenAs, List<Function> functions)
			{
				this.WordCount		+= 0;
				this.IsSentence		 = false;
				this.IsPunctuation	 = false;
				this.IsSpoken		 = true;

				this.Fragments.Add(new DefinitionFragment(synthesized.Name, spokenAs, functions));
			}

			public	void	Append(Variable variable, SpokenAs? spokenAs, List<Function> functions)
			{
				Debug.Assert(this.Fragments.Count == 0, "Adding a variable to a existing prompt?");

				this.WordCount		+= 1;
				this.IsSentence		 = false;
				this.IsPunctuation	 = false;
				this.IsSeparate		 = false;

				if((variable.SpokenAs.HasValue && variable.SpokenAs != SpokenAs.UNKNOWN) || (spokenAs.HasValue && spokenAs != SpokenAs.UNKNOWN))
					this.IsSpoken	= true;
				else
				{
					if(!this.Variables.Contains(variable.Name))
						this.Variables.Add(variable.Name);
				}

				this.Fragments.Add(new DefinitionFragment(variable.Name, spokenAs, functions));
			}

			public void		SetLineBreak()
			{
				this.IsLineBreak	= true;
			}
			#endregion
		}
		#endregion

		#region LastBuilder
		private	class LastBuilder: Builder
		{
			#region Constructor
			public	LastBuilder()
				:base()
			{
			}
			#endregion

			#region Methods
			public	bool	CanCombine(NextBuilder next)
			{
				return	/* Rule 1 */	(!(next.IsLineBreak || this.IsLineBreak))															&&
						/* Rule 2 */	(!this.IsSpoken || next.IsPunctuation || next.IsSpoken)												&&
										(!next.IsSpoken || this.IsPunctuation || this.IsSpoken)												&&
				//		/* Rule 3 */	(this.Variables.EqualsList(next.Variables)							||
				//		/* Rule 4 */	((!this.IsSentence || this.WordCount <= shortSentence)		||
				//						 (!next.IsSentence || next.WordCount <= shortSentence))										&&
						/* Rule 5 */	(this.WordCount+next.WordCount < maxWordCount) &&
						/* Rule 6 */	CanCombineAlternationCheck(next);
			}

			/// <summary>
			/// Rule 6: Always separate sentences that have alternations in them from those that didn't.
			/// Additionally, consecutive sentences with alternations are to be separated if they rely on
			/// different alternations and to be kept together if they rely on the same set of variables.
			/// </summary>
			/// <param name="next"></param>
			/// <returns></returns>
			private bool CanCombineAlternationCheck(NextBuilder next)
			{
				if (this.IsSentence && next.HasAlternation)
				{
					if (this.HasAlternation && this.Variables.EqualsList(next.Variables))	// consecutive sentences with same variables
						return true;
					return false;
				}

				if (this.HasAlternation && next.IsSentence)
				{
					if(next.HasAlternation && this.Variables.EqualsList(next.Variables))	// consecutive sentences with same variables
						return true;
					if(!next.IsSpoken && !next.IsSeparate && next.WordCount <= 1)
						return true;
					return false;
				}

				return this.WordCount+next.WordCount < maxWordCount;
			}

			public	void	Absorb(NextBuilder next)
			{
				foreach(Fragment fragment in next.Fragments)
					this.Fragments.Add(fragment);

				this.WordCount		+= next.WordCount;
				this.IsSentence		 = next.IsSentence;
				this.IsSpoken		 = this.IsSpoken || next.IsSpoken;
				this.IsPunctuation	 = this.IsPunctuation && next.IsPunctuation;
				this.IsLineBreak	 = next.IsLineBreak;
				this.HasAlternation = this.HasAlternation || next.HasAlternation;

				foreach(string variable in next.Variables)
				{
					if(!this.Variables.Contains(variable))
						this.Variables.Add(variable);
				}

				next.Clear();
			}

			public	void		AddToMarkedPrompts(List<MarkedPrompt> marked)
			{
				List<Fragment>		combined	= new List<Fragment>();
				Fragment			current		= null;
				MarkedPrompt		after		= null;

				foreach(Fragment frag in this.Fragments)
				{
					if(current is TextFragment && frag is TextFragment)
						(current as TextFragment).Text	+= (frag as TextFragment).PromptText;
					else
						combined.Add(current = frag);
				}

				if(combined.Count > 0)
				{
					if(combined[0] is TextFragment)
					{
						TextFragment	tf		= combined[0] as TextFragment;
						int				leading	= tf.Text.LeadingPunctuation();

						if(leading > 0)
						{
							string	punctuation	= tf.Text.Substring(0, leading);
							tf.Text				= tf.Text.Substring(leading);

							marked.Add(new MarkedNonSpokenPrompt(punctuation));
							if(tf.Text.Length == 0)
								combined.RemoveAt(0);
						}
					}
				}

				if(combined.Count > 0)
				{
					if(this.IsSpoken)
						marked.Add(new MarkedSpokenPrompt(combined));
					else
					if(this.Variables.Count == 0)
						marked.Add(new MarkedStaticPrompt(combined));
					else
						marked.Add(new MarkedVariablePrompt(combined, this.Variables));
				}

				if(this.IsLineBreak)
				{
					marked.Add(new MarkedLineBreak());
				}

				if(after != null)
					marked.Add(after);
			}
			#endregion
		}
		#endregion

		#region Constructor
		public	PromptMarker(Application application)
		{
			this.Application		= application;

			this.Marked				= new List<MarkedPrompt>();
			this.Next				= new NextBuilder();
			this.Last				= new LastBuilder();
		}
		#endregion

		#region Properties
		public	List<MarkedPrompt>	Marked			{ get; set; }

		private Application			Application		{ get; set; }
		private	LastBuilder			Last			{ get; set; }
		private	NextBuilder			Next			{ get; set; }
		#endregion

		#region Methods
		private	void Output()
		{
			if(!this.Last.IsEmpty)
			{
				this.Last.AddToMarkedPrompts(this.Marked);
				this.Last.Clear();
			}
			this.Last.Absorb(this.Next);
		}

		private void Flush()
		{
			this.Output();
			this.Output();
		}

		private	void	AbsorbOrOutput()
		{
			if(this.Last.CanCombine(this.Next))
				this.Last.Absorb(this.Next);
			else
				this.Output();
		}

		public	void	Append(Prompt prompt)
		{
			if(prompt is StaticPrompt)
			{
				StaticPrompt	staticPrompt = prompt as StaticPrompt;

				foreach(string sentence in staticPrompt.Text.SplitSentences())
				{
					int	wc	= sentence.WordCount();

					if((this.Last.IsSpoken && !sentence.IsPunctuation()) || this.Next.IsLineBreak || this.Last.IsSpoken != (this.Next.IsSpoken || this.Next.IsPunctuation))
						this.AbsorbOrOutput();

					this.Next.Append(sentence);

					if (this.Next.IsSentence)
						this.AbsorbOrOutput();
				}
			}
			else
			if(prompt is DynamicPrompt)
			{
				DynamicPrompt	dynamicPrompt	= prompt as DynamicPrompt;
				Definition		definition		= this.Application.Definitions[dynamicPrompt.Definition.ToLower().Trim()];

				if(definition is Alternation)
				{
					Alternation	alternation = definition as Alternation;

					if((alternation.SpokenAs.HasValue && alternation.SpokenAs != SpokenAs.UNKNOWN) || (dynamicPrompt.SpokenAs.HasValue && dynamicPrompt.SpokenAs != SpokenAs.UNKNOWN))
					{
						if(!this.Next.IsEmpty && !this.Next.IsSpoken)
							this.AbsorbOrOutput();
					}
					else
					{
						if(this.Next.IsSpoken || this.Next.IsLineBreak || this.Last.IsSpoken != (this.Next.IsSpoken || this.Next.IsPunctuation))
							this.AbsorbOrOutput();
					}

					this.Next.Append(alternation, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
				}
				else
				if(definition is Constant)
				{
					Constant	constant	= definition as Constant;

					this.Flush();

					this.Next.Append(constant, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
					this.Flush();
				}
				else
				if(definition is DefinitionList)
				{
					DefinitionList	definitionList	= definition as DefinitionList;

					if(!this.Next.IsEmpty && !this.Next.IsSpoken)
						this.AbsorbOrOutput();
					this.Next.Append(definitionList, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
				}
				else
				if(definition is Parameter)
				{
					Parameter	parameter	= definition as Parameter;

					if(!this.Next.IsEmpty && !this.Next.IsSpoken)
						this.AbsorbOrOutput();
					this.Next.Append(parameter, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
				}
				else
				if(definition is PromptBuilder)
				{
					PromptBuilder	builder	= definition as PromptBuilder;

					this.Flush();
					this.Next.Append(builder, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
					this.Flush();
				}
				else
				if(definition is Schedule)
				{
					Schedule	schedule	= definition as Schedule;

					if(!this.Next.IsEmpty && !this.Next.IsSpoken)
						this.AbsorbOrOutput();
					this.Next.Append(schedule, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
				}
				else
				if(definition is Synthesized)
				{
					Synthesized	synthesized	= definition as Synthesized;

					if(!this.Next.IsEmpty && !this.Next.IsSpoken)
						this.AbsorbOrOutput();
					this.Next.Append(synthesized, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
				}
				else
				if(definition is Variable)
				{
					Variable	variable	= definition as Variable;

					this.AbsorbOrOutput();
					this.Output();
					this.Next.Append(variable, dynamicPrompt.SpokenAs, dynamicPrompt.Functions);
					this.Flush();
				}
			}
			else
			if(prompt is LineBreak)
			{
				this.AbsorbOrOutput();
				this.Output();
				this.Next.SetLineBreak();
			}
		}

		public void Close()
		{
			if(Last.CanCombine(Next))
				Last.Absorb(Next);

			this.Flush();
		}
		#endregion

		private	static readonly int			maxWordCount	= 100;

	}
}
