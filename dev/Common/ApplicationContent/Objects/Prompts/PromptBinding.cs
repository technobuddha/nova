using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class PromptBinding: IEquatable<PromptBinding>
	{
		#region Constructors
		public PromptBinding()
			:this(null)
		{
		}

		public PromptBinding(string promptText)
		{
			this.PromptText					= promptText;
		}
		#endregion

		#region Properties
		[JsonProperty]
		public		string				PromptText								{ get; set; }

		[JsonProperty]
		public		string				BoundAudioPrompt						{ get; set; }
		#endregion

		#region IEquatable
		public bool Equals(PromptBinding other)
		{
			return other != null &&
				(this.PromptText			== null ? other.PromptText			== null : this.PromptText.Equals(other.PromptText))					&&
				(this.BoundAudioPrompt		== null ? other.BoundAudioPrompt	== null : this.BoundAudioPrompt.Equals(other.BoundAudioPrompt));
		}
		#endregion
	}
}
