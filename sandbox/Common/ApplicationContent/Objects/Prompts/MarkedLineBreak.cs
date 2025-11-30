using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class MarkedLineBreak: MarkedPrompt
	{
		#region Constructor
		public MarkedLineBreak()
		{
		}
		#endregion
		#region Properties
		[JsonIgnore]
		public	override string								PromptText	{ get { return PromptList.EndOfLineSymbol.ToString(); } }
		#endregion
		#region Methods
		public override string Display(DefinitionResolver resolver)
		{
			return "\n";
		}
		#endregion
	}
}
