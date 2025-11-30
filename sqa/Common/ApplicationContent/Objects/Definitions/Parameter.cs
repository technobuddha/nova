using System;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Parameter : RetrievableDefinition, ISpeakable, IEquatable<Parameter>
	{
		#region Constructors
		public Parameter()
		:this(null, Definitions.SpokenAs.UNKNOWN, RetrieveFrom.Internal, false, 0, DataType.String)
		{
		}

		public Parameter(string name, SpokenAs spokenAs, RetrieveFrom retrieveFrom, bool readOnly = false, int size = 0, DataType dataType = DataType.String)
		:base(name)
		{
			this.SpokenAs		= spokenAs;
			this.Size			= size;
			this.RetrieveFrom	= retrieveFrom;
			this.ReadOnly		= readOnly;
			base.DataType		= dataType;
		}
		#endregion
		#region Properties
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public			SpokenAs?		SpokenAs										{ get; set; }

		/// <summary>
		/// For SpokenAs=Custom. It holds an optional path to files.
		/// </summary>
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public			string			SpokenAsCustomPath								{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public			int				Size											{ get; set; }

		[JsonProperty]
		public override	int				Length											{ get { return this.Size; } }

		[JsonProperty]
		public			bool			SuppressCheck									{ get; set; }

		[JsonIgnore]
		public override	SpokenAs		SpeakAs											{ get { return this.SpokenAs ?? Definitions.SpokenAs.Text; } }
		#endregion
		#region IEquatable
		public bool Equals(Parameter other)
		{
			return	other != null && base.Equals(other) &&
					SpokenAs == other.SpokenAs &&
					((this.SpokenAsCustomPath == null) || this.SpokenAsCustomPath.Equals(other.SpokenAsCustomPath)) &&
					(this.Length.Equals(other.Length));
		}
		#endregion
	}
}
