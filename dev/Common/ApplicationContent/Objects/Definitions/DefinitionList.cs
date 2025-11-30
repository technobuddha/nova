using System;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject]
	public class DefinitionList: Definition, IEquatable<DefinitionList>
	{
		#region Constructors
		public DefinitionList()
		:this(null, new List<string>())
		{
		}

		public DefinitionList(string name, List<string> definitions)
		:base(name)
		{
			this.Definitions	= definitions;
		}
		#endregion
		#region Properties
		[SimilarityDetector(typeof(EnumerableOfTSimilarityDetector<string>))] [DifferenceDetector(typeof(EnumerableOfTDifferenceDetector<string>))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public				List<string>				Definitions			{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				Coordinator					Coordinator			{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public override		DataType					DataType			{ get { return DataType.DefinitionList; } set { } }

		[JsonProperty]
		public override		int							Length				{ get { return 0; } }

		[JsonIgnore]
		public override		SpokenAs					SpeakAs				{ get { return SpokenAs.List; } }
		#endregion
		#region Methods
		public override Value ResolveValue(DefinitionResolver resolver)
		{
			if(resolver == null)	throw new ArgumentNullException(nameof(resolver));

			var listValue	= new ListValue();
			foreach(var definitionName in this.Definitions)
			{
				var definition	= resolver.GetDefinition(definitionName);
				if(definition == null)
					throw new InvalidOperationException($"DefinitionList {this.Name} refers to {definitionName} which does not exist.");
				if(!(definition is Parameter))
					throw new InvalidOperationException($"DefinitionList {this.Name} refers to {definitionName} which is of type {definition.GetType().Name}.");

				var parameter	= definition as Parameter;
				var value		= resolver.Display(parameter, null);	// internally each Parameter will add its own formatting

				if (!String.IsNullOrEmpty(value))
				{
					listValue.Add(value);
				}
			}

			return new Value(listValue, DataType.DefinitionList);
		}
		#endregion
		#region IEquatable
		public bool Equals(DefinitionList other)
		{
			return	(base.Equals(other)																						) &&
					(this.Definitions	== null ? other.Definitions == null : this.Definitions.EqualsList(other.Definitions));
		}
		#endregion
	}
}
