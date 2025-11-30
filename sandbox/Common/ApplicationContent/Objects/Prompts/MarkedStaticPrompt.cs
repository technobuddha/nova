using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class MarkedStaticPrompt: MarkedPromptBindable
	{
		#region Constructors
		public MarkedStaticPrompt()
			:this(new List<Fragment>(), new Dictionary<string, PromptBinding>(), new List<string>(), null)
		{
		}

		public MarkedStaticPrompt(List<Fragment> fragments)
			:base(fragments, new Dictionary<string, PromptBinding>(), new List<string>(), null)
		{
		}

		public MarkedStaticPrompt(List<Fragment> fragments, Dictionary<string, PromptBinding> bindings)
			:base(fragments, bindings, new List<string>(), null)
		{
		}


		public MarkedStaticPrompt(List<Fragment> fragments, Dictionary<string, PromptBinding> bindings, List<string> tags, string voiceTalent)
			:base(fragments, bindings, tags, voiceTalent)
		{
		}
		#endregion

		#region IEquatable
		public bool Equals(MarkedStaticPrompt other)
		{
			return other != null && base.Equals(other);
		}
		#endregion
	}
}
