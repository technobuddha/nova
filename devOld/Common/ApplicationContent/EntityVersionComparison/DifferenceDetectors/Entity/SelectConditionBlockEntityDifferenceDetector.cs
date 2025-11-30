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
	/// EntityDifferenceDetector for SelectConditionBlock class.
	/// Selects property DifferenceDetectors based on SelectConditionBlock.ConditionOperator.
	/// The Operator determines if the ConditionValues field is used.
	/// </summary>
	public class SelectConditionBlockEntityDifferenceDetector : EntityDifferenceDetector
	{

		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new SelectConditionBlockIncludesProperty();
		}
	}
}
