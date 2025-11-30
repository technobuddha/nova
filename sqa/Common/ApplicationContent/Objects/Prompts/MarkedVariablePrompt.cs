using System;
using System.Collections.Generic;
using System.Text;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class MarkedVariablePrompt: MarkedPromptBindable
	{
		#region Constructors
		public MarkedVariablePrompt()
			:this(new List<Fragment>(), new Dictionary<string, PromptBinding>(), new List<string>(), null, new List<string>())
		{
		}

		public MarkedVariablePrompt(List<Fragment> fragments, List<string> variables)
			:this(fragments, new Dictionary<string, PromptBinding>(), new List<string>(), null, variables)
		{
		}

		public MarkedVariablePrompt(List<Fragment> fragments, Dictionary<string, PromptBinding> bindings, List<string> tags, string voiceTalent, List<string> variables)
			:base(fragments, bindings, tags, voiceTalent)
		{
			this.Variables	= variables;
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	List<string>						Variables					{ get; set; }
		#endregion

		#region Methods
		public	override		MarkedPromptBindable	GenerateBindings(Application application)
		{
			var resolver		= new DefinitionResolver(application);
			var	variables		= new List<Variable>();
			var indices			= new List<int>();

			foreach(string definitionName in this.Variables)
			{
				Definition	definition	= resolver.GetDefinition(definitionName);

				if(definition is Variable)
				{
					variables.Add(definition as Variable);
					indices.Add(0);
				}
			}

			for(;;)
			{
				var key		= new StringBuilder();
				var prompt	= new StringBuilder();

				for(var i = 0; i < variables.Count; ++i)
				{
					var option	= variables[i].ValueOptions[indices[i]];

					if(i > 0) key.Append('♦');
					key.Append(option);

					resolver.SetValue(variables[i].Name, option);
				}

				foreach(Fragment fragment in this.Fragments)
				{
					if(fragment is TextFragment)
					{
						TextFragment	textFragment	= fragment as TextFragment;

						prompt.Append(textFragment.Text);
					}
					else
					if(fragment is DefinitionFragment)
					{
						DefinitionFragment	definitionFragment	= fragment as DefinitionFragment;
						string				definitionName		= definitionFragment.Definition;

						prompt.Append(resolver.Display(definitionName, definitionFragment.Functions));
					}
				}

				this.Bindings[key.ToString()] = new PromptBinding(prompt.ToString());

				for(var i = 0;;)
				{
					indices[i]++;
					if(indices[i] >= variables[i].ValueOptions.Count)
					{
						indices[i]	= 0;
						if(++i >= indices.Count)
							return this;
					}
					else
						break;
				}
			}
		}
		#endregion

		/// <summary>
		/// Builds a list of all Definition Names found in this Prompt
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void ScanDefinitions(UniqueDefinitionNames foundNames, object source)
		{
			base.ScanDefinitions(foundNames, source);
			if (Variables != null)
				foreach (var name in Variables)
					foundNames.Add(name, source);
		}

		#region IEquatable
		public bool Equals(MarkedVariablePrompt other)
		{
			return	other != null && base.Equals(other)																			&&
					(this.Variables	== null	? other.Variables == null : this.Variables.EqualsList(other.Variables));
		}
		#endregion
	}
}
