using System;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Constant : Definition, IFinish, ISpeakable, IEquatable<Constant>
	{
		#region Constructors
		public Constant()
		:this(null, null)
		{
		}

		public Constant(string name, string	value)
		:base(name)
		{
			this.Value		= value;
		}
		#endregion
		#region Properties
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				string				Value				{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public override		DataType			DataType			{ get { return DataType.String; } set { } }

		[JsonProperty]
		public override		int					Length				{ get { return this.Value == null ? 0 : this.Value.Length; } }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				SpokenAs?			SpokenAs			{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				string				SpokenAsCustomPath	{ get; set; }

		[JsonIgnore]
		public override		SpokenAs			SpeakAs				{ get { return this.SpokenAs ?? Definitions.SpokenAs.Text; } }

		/// <summary>
		/// The second of two formatting rules to prepare string output of definition values.
		/// Any data type conversion to strings are here. Anything that needs to allow what's in presentation
		/// to still happen will be here.
		/// </summary>
		[JsonProperty] [DifferenceDetector] [SimilarityDetector]
		public				Formatting?			Formatting			{ get; set; }

		/// <summary>
		/// The second of two formatting rules to prepare string output of definition values.
		/// Its values always work on an existing string, modifying it further.
		/// </summary>
		[JsonProperty] [DifferenceDetector] [SimilarityDetector]
		public				Presentation?		Presentation		{ get; set; }

		[JsonProperty]
		public				bool			SuppressCheck									{ get; set; }
		#endregion
		#region Methods
		public override Value ResolveValue(DefinitionResolver resolver)
		{
			if(this.Value == null)
				throw new CouldNotResolveDefinitionException(this.Name, $"Null assigned to the Constant value.");

			return new Value(this.Value, DataType.String);
		}
		#endregion
		#region IEquatable
		public bool Equals(Constant other)
		{
			return	(base.Equals(other)															) &&
				(this.Value	== null ? other.Value == null :this.Value.Equals(other.Value)	) &&
				(this.Formatting == other.Formatting) &&
				(this.Presentation == other.Presentation);
		}
		#endregion
	}
}
