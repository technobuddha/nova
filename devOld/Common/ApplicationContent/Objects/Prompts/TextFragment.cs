using Newtonsoft.Json;
using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class TextFragment: Fragment, IEquatable<TextFragment>
	{
		#region Constructors
		public TextFragment()
			:this(string.Empty)
		{
		}

		public TextFragment(string text)
		{
			this.Text = text;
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
		public bool Equals(TextFragment other)
		{
			return other != null && base.Equals(other) &&
				(this.Text == null ? other.Text == null :this.Text.Equals(other.Text));
		}
		#endregion
	}
}
