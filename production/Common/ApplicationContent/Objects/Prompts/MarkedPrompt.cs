using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class MarkedPrompt: Prompt, IEquatable<MarkedPrompt>
	{
		#region Constructor
		public MarkedPrompt()
			:base()
		{
		}
		#endregion

		#region IEquatable
		public bool Equals(MarkedPrompt other)
		{
			return other != null && base.Equals(other);
		}
		#endregion
	}
}
