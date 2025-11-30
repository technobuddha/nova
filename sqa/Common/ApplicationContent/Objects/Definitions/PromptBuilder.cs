using System;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class PromptBuilder: Definition, IEquatable<PromptBuilder>
	{
		#region Constructors
		public PromptBuilder()
			:this(null)
		{
		}

		public PromptBuilder(string name)
			:base(name)
		{
		}
		#endregion
		#region Properties
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public override		DataType						DataType			{ get { return DataType.Prompt; } set { } }

		[JsonProperty]
		public	override	int								Length				{ get { return 0; } }

		[JsonIgnore]
		public	override	SpokenAs						SpeakAs				 { get { return SpokenAs.UNKNOWN; } }
		#endregion
		#region Methods
		public override Value ResolveValue(DefinitionResolver resolver)
		{
			throw new NotImplementedException();
		}
		#endregion
		#region IEquatable
		public bool Equals(PromptBuilder other)
		{
			return other != null && base.Equals(other);
		}
		#endregion
	}
}
