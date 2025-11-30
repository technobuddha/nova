using System;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Alternation : Definition, IFinish, ISpeakable, IEquatable<Alternation>
	{
		#region Constructors
		public Alternation()
		:this(null, null, new Dictionary<string, string>())
		{
		}

		public Alternation(string name, string variableName, Dictionary<string, string> mappings)
		:base(name)
		{
			this.VariableName		= variableName;
			this.Mappings			= mappings;
		}
		#endregion
		#region Properties
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				string							VariableName		{ get; set; }

		[DifferenceDetector(typeof(TagsDifferenceDetector))] [SimilarityDetector(typeof(TagsSimilarityDetector))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public				Dictionary<string, string>		Mappings			{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public override		DataType						DataType			{ get { return DataType.String; } set { } }

		[JsonProperty]
		public override		int								Length				{ get { return this.Mappings == null ? 0 : this.Mappings.MaxLength(); } }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				SpokenAs?						SpokenAs			{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				string							SpokenAsCustomPath	{ get; set; }


		[JsonIgnore]
		public override		SpokenAs						SpeakAs				{ get { return this.SpokenAs ?? Definitions.SpokenAs.Text; } }

		/// <summary>
		/// The second of two formatting rules to prepare string output of definition values.
		/// Any data type conversion to strings are here. Anything that needs to allow what's in presentation
		/// to still happen will be here.
		/// </summary>
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				Formatting?						Formatting			{ get; set; }

		/// <summary>
		/// The second of two formatting rules to prepare string output of definition values.
		/// Its values always work on an existing string, modifying it further.
		/// </summary>
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				Presentation?					Presentation		{ get; set; }

		[JsonProperty]
		public			bool			SuppressCheck									{ get; set; }

		#endregion
		#region Methods
		public override Value ResolveValue(DefinitionResolver resolver)
		{
			if(resolver == null)
				throw new ArgumentNullException(nameof(resolver));
			if(String.IsNullOrWhiteSpace(this.VariableName))
				throw new CouldNotResolveDefinitionException(this.Name, $"Alternation variable is not defined.");

			var	variable	= resolver.GetDefinition(this.VariableName);
			if(variable == null)
				throw new CouldNotResolveDefinitionException(this.Name, $"Alternation variable '{this.VariableName}' can not be found.");
			else
			if(!(variable is Variable))
				throw new CouldNotResolveDefinitionException(this.Name, $"Alternation variable '{this.VariableName}' is not a definition of type variable");

			var		key	= variable.ResolveValue(resolver).AsString(resolver.CultureInfo);
			string	value;
			if(this.Mappings.TryGetValue(key, out value))
				return new Value(value, DataType.String);
			else
				throw new CouldNotResolveDefinitionException(this.Name, $"Alternation does not have a mapping for '{key}' returned from '{this.VariableName}'");
		}

		public override List<string> GetChildDefinitionNames()
		{
			if (!String.IsNullOrWhiteSpace(this.VariableName))
				return new List<string> { this.VariableName };
			return null;
		}
		#endregion
		#region IEquatable
		public bool Equals(Alternation other)
		{
			return	(base.Equals(other)																								) &&
				(this.VariableName		== null ? other.VariableName	== null :this.VariableName.Equals(other.VariableName)		) &&
				(this.Mappings			== null ? other.Mappings		== null :this.Mappings.EqualsDictionary(other.Mappings)		) &&
				(this.Formatting == other.Formatting) &&
				(this.Presentation == other.Presentation);
		}
		#endregion
	}
}
