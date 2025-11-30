using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class MarkedSpokenPrompt: MarkedPromptComposite
	{
		#region Constructor
		public MarkedSpokenPrompt()
			:this(new List<Fragment>())
		{
		}

		public MarkedSpokenPrompt(List<Fragment> fragments)
			:base(fragments)
		{
		}
		#endregion
	}
}
