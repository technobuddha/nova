using System;
using System.Collections.Generic;
using System.Text;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class MarkedPromptBindable: MarkedPromptComposite, IEquatable<MarkedPromptBindable>
	{
		#region Constructor
		public MarkedPromptBindable()
			:this(new List<Fragment>(), new Dictionary<string, PromptBinding>(), new List<string>(), null)
		{
		}

		public MarkedPromptBindable(List<Fragment> fragments)
			:this(fragments, new Dictionary<String, PromptBinding>(), new List<string>(), null)
		{
		}

		public MarkedPromptBindable(List<Fragment> fragments, Dictionary<string, PromptBinding> bindings, List<string> tags, string voiceTalent)
			:base(fragments)
		{
			this.Bindings		= bindings;
			this.Tags			= tags;
			this.VoiceTalent	= voiceTalent;
		}
		#endregion

		#region Properties
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, PromptBinding>			Bindings					{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	string										VoiceTalent					{ get; set; }

		[JsonProperty]
		public	List<string>								Tags						{ get; private set; }
		#endregion

		#region Methods
		public	virtual MarkedPromptBindable	GenerateBindings(Application application)
		{
			StringBuilder	promptText	= new StringBuilder();

			foreach(Fragment fragment in this.Fragments)
			{
				if(fragment is TextFragment)
				{
					TextFragment	textFragment	= fragment as TextFragment;

					promptText.Append(textFragment.Text);
				}
				else
				if(fragment is DefinitionFragment)
				{
					DefinitionFragment	definitionFragment	= fragment as DefinitionFragment;
					Definition			definition			= application.Definitions[definitionFragment.Definition.ToLower()];

					if(definition is Constant)
					{
						Constant	constant	= definition as Constant;

						promptText.Append(constant.Value);
					}
				}
			}

			//string	text	= new Regex(@"[ ]{2,}").Replace(promptText.ToString().Trim(), @" ");

			this.Bindings[string.Empty] = new PromptBinding(promptText.ToString());

			return this;
		}

		public void Unbind()
		{
			foreach(KeyValuePair<string, PromptBinding> kvp in this.Bindings)
			{
				PromptBinding	binding			= kvp.Value;
				binding.BoundAudioPrompt		= null;
			}
		}
		#endregion

		#region IEquatable
		public bool Equals(MarkedPromptBindable other)
		{
			return	(other != null && base.Equals(other)																			) &&
					(this.Bindings		== null ? other.Bindings		== null : this.Bindings.EqualsDictionary(other.Bindings)	) &&
					(this.VoiceTalent	== null ? other.VoiceTalent		== null : this.VoiceTalent.Equals(other.VoiceTalent)		) &&
					(this.Tags			== null ? other.Tags			== null : this.Tags.EqualsList(other.Tags)					);
		}
		#endregion
	}
}
