using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class StaticPrompt : UnmarkedPrompt
	{
		#region Constructors
		public StaticPrompt()
			:this(string.Empty)
		{
		}

		/// <summary>
		/// Initializes a new instance of the <see cref="StaticPrompt"/> class.
		/// </summary>
		/// <param name="prompt">The prompt.</param>
		public StaticPrompt(string prompt)
			:base()
		{
			this.Text = prompt;
		}
		#endregion
		#region Properties
		[JsonProperty]
		public		string					Text				{ get; set; }

		[JsonIgnore]
		public		override string			PromptText			{ get { return this.Text; } }
		#endregion
		#region Methods
		public override string Display(DefinitionResolver resolver)
		{
			return this.Text;
		}
		#endregion
		#region IEquatable
		public bool Equals(StaticPrompt other)
		{
			return other != null &&
				(this.Text == null ? other.Text == null :this.Text.Equals(other.Text));
		}
		#endregion
	}
}
