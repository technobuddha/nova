using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	/// <summary>
	/// Variant of ConditionBlock that is designed for Select module components.
	/// The Condition is not determined until the Select module component
	/// calls InitCondition.
	/// </summary>
	[DifferenceDetector(typeof(SelectConditionBlockEntityDifferenceDetector))]
	[SimilarityDetector(typeof(SelectConditionBlockEntitySimilarityDetector))]
	public class SelectConditionBlock : ConditionBlock
	{
		public SelectConditionBlock() : base()
		{
		}

		public SelectConditionBlock(List<ModuleComponent> conditionContents) : base(null, conditionContents)
		{
		}

		/// <summary>
		/// The generated label, set by InitCondition. This field is NOT saved.
		/// It does support version differences because it replaces the actual condition.
		/// </summary>
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonIgnore]
		public string Label { get; set; }

		/// <summary>
		/// Creates the Condition based on the inputs.
		/// </summary>
		/// <remarks>
		/// <para>Select modulecomponent is expected to call this on all child SelectConditionBlocks
		/// prior to evaluation.</para>
		/// </remarks>
		/// <param name="owner">From Select</param>
		/// <param name="sequenceNumber">From Select, based on the sequence counter
		/// always starting at 0.</param>
		public void InitCondition(ModuleSelect owner, int sequenceNumber)
		{
			this.Condition = new ConditionExpression(owner.DefinitionName, ConditionOperator.IS,
				(sequenceNumber + owner.InitialSequenceNumber).ToString());
			this.Label = $"{owner.Label} {sequenceNumber + 1}";
		}
	}
}
