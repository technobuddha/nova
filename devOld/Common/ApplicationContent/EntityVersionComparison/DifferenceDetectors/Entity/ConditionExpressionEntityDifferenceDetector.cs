using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// EntityDifferenceDetector for ConditionExpression class.
	/// Selects property DifferenceDetectors based on ConditionExpression.ConditionOperator.
	/// The Operator determines if the ConditionValues field is used.
	/// </summary>
	public class ConditionExpressionEntityDifferenceDetector : EntityDifferenceDetector
	{

		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new ConditionExpressionIncludesProperty();
		}

		public void PopulateProperties(IEntitySource entitySource)
		{
			ConditionExpression conditionExpression = (ConditionExpression)entitySource.Entity;
			this.Properties.Add(
				new PropertyDifferenceSource(nameof(ConditionExpression.ConditionVariable),
					conditionExpression.ConditionVariable,
					new DefinitionNameDifferenceDetector()));
			this.Properties.Add(
				new PropertyDifferenceSource(nameof(ConditionExpression.ConditionOperator),
					conditionExpression.ConditionOperator,
					new EnumeratedTypeDifferenceDetector()));
			this.Properties.Add(
				new PropertyDifferenceSource(nameof(ConditionExpression.ConditionValues),
					conditionExpression.ConditionValues,
					new EnumerableOfTDifferenceDetector<string>()));
			ConditionDateExpression dateExp = conditionExpression as ConditionDateExpression;
			if (dateExp != null)
			{
				this.Properties.Add(
					new PropertyDifferenceSource(nameof(ConditionDateExpression.DateElements),
						dateExp.DateElements,
						new EnumeratedTypeDifferenceDetector()));
				this.Properties.Add(
					new PropertyDifferenceSource(nameof(ConditionDateExpression.ValueSource),
						dateExp.ValueSource,
						new EnumeratedTypeDifferenceDetector()));
			}
			ConditionDateIntervalExpression intervalExp = conditionExpression as ConditionDateIntervalExpression;
			if (intervalExp != null)
			{
				this.Properties.Add(
					new PropertyDifferenceSource(nameof(ConditionDateIntervalExpression.NumberOfDays),
						intervalExp.NumberOfDays,
						new IntegerDifferenceDetector()));
				this.Properties.Add(
					new PropertyDifferenceSource(nameof(ConditionDateIntervalExpression.RelationOperator),
						intervalExp.RelationOperator,
						new EnumeratedTypeDifferenceDetector()));
			}

		}
	}
}
