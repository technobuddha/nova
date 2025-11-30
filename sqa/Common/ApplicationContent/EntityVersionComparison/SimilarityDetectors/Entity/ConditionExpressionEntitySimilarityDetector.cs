using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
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

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// EntitySimilarityDetector for ConditionExpression class.
	/// Selects property SimilarityDetectors based on ConditionExpression.ConditionOperator.
	/// The Operator determines if the ConditionValues field is used.
	/// </summary>
	public class ConditionExpressionEntitySimilarityDetector : EntitySimilarityDetector
	{
#if false
		public ConditionExpressionEntitySimilarityDetector(string entityName) : base(entityName)
		{

		}
#endif
		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new ConditionExpressionIncludesProperty();
		}
	}
}
