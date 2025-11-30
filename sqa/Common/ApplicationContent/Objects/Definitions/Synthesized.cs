using System;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Synthesized : Definition, IEquatable<Synthesized>
	{
		#region Constructors
		public Synthesized()
		:this(null)
		{
		}

		public Synthesized(string name, SynthesisType synthesisType=SynthesisType.Tone, int duration= 600, int frequency= 440)
		:base(name)
		{
			this.Duration		= duration;
			this.Frequency		= frequency;
		}
		#endregion
		#region Properties
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				SynthesisType					SynthesisType		{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				 int							Duration			{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				int								Frequency			{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]

		public				string							Tones				{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public override		DataType						DataType			{ get { return DataType.Prompt; } set { } }

		[JsonProperty]
		public override		int								Length				{ get { return 0; } }

		[JsonIgnore]
		public override		SpokenAs						SpeakAs				{ get { return SpokenAs.UNKNOWN; } }
		#endregion
		#region Methods
		public override Value ResolveValue(DefinitionResolver resolver)
		{
			throw new NotImplementedException();
		}
		#endregion
		#region IEquatable
		public bool Equals(Synthesized other)
		{
			return	(base.Equals(other))								&&
					(this.SynthesisType.Equals(other.SynthesisType))	&&
					(this.Duration.Equals(other.Duration))				&&
					(this.Frequency.Equals(other.Frequency));
		}
		#endregion
	}
}
