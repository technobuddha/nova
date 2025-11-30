using System;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Variable : RetrievableDefinition, ISpeakable, IEquatable<Variable>
	{
		#region Constructors
		public Variable()
			:this(null, new List<string>(), RetrieveFrom.Internal, null)
		{
		}

		public Variable(string name, IEnumerable<string> valueOptions, RetrieveFrom retrieveFrom, string language = null, bool readOnly = false)
			:this(name, new List<string>(valueOptions), retrieveFrom, language, readOnly)
		{
		}

		public Variable(string name, List<string> valueOptions, RetrieveFrom retrieveFrom, string language = null, bool readOnly = false)
			:base(name)
		{
			this.ValueOptions	= valueOptions;
			this.RetrieveFrom	= retrieveFrom;
			this.ReadOnly		= readOnly;
			this.Language		= language;
		}
		#endregion
		#region Properties
		[DifferenceDetector(typeof(EnumerableOfTDifferenceDetector<string>))] [SimilarityDetector(typeof(EnumerableOfTSimilarityDetector<string>))]
		[JsonProperty]
		public					List<string>		ValueOptions									{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public					string				Language										{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public override			DataType			DataType										{ get { return DataType.String; } set { } }

		[JsonProperty]
		public override			int					Length											{ get { return ValueOptions == null ? 0 : this.ValueOptions.MaxLength(); } }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public					SpokenAs?			SpokenAs										{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public					string				SpokenAsCustomPath								{ get; set; }

		[JsonIgnore]
		public override			SpokenAs			SpeakAs											{ get { return this.SpokenAs ?? Definitions.SpokenAs.Text; } }

		[JsonProperty]
		public			bool			SuppressCheck									{ get; set; }
		#endregion
		#region Methods
		public override Value ResolveValue(DefinitionResolver resolver)
		{
			var value	= base.ResolveValue(resolver);

			if(this.ValueOptions.Contains(value.AsString(resolver.CultureInfo)))
				return value;
			else
				throw new Exception($"Definition {this.Name} resolved to '{value.AsString(resolver.CultureInfo)}' which is not a valid option.");
		}
		#endregion
		#region IEquatable
		public bool Equals(Variable other)
		{
			return other != null && base.Equals(other) &&
				(this.ValueOptions		== null ? other.ValueOptions	== null :this.ValueOptions.EqualsList(other.ValueOptions)	);
		}
		#endregion
	}
}
