using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class MarkedNonSpokenPrompt: MarkedPrompt
	{
		#region Constructor
		public MarkedNonSpokenPrompt(string text)
		{
			this.Text		= text;
		}
		#endregion
		#region Properties
		[JsonProperty]
		public	string										Text		{ get; set; }

		[JsonIgnore]
		public	override string								PromptText	{ get { return this.Text; } }
		#endregion
		#region Methods
		public override string Display(DefinitionResolver resolver)
		{
			return this.Text;
		}
		#endregion
	}
}

