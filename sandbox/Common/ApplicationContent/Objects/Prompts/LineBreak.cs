using Newtonsoft.Json;
using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class LineBreak: UnmarkedPrompt, IEquatable<LineBreak>
	{
		#region Constructors
		public LineBreak()
			:base()
		{
		}
		#endregion
		#region Properties
		[JsonIgnore]
		public	override string		PromptText							{ get { return "\n"; } }
		#endregion
		#region Methods
		public override string Display(DefinitionResolver resolver)
		{
			return "\n";
		}
		#endregion
		#region IEquatable
		public bool Equals(LineBreak other)
		{
			return other != null && base.Equals(other);
		}
		#endregion
	}
}
