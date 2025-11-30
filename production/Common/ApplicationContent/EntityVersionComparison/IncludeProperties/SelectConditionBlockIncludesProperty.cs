using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties
{
	/// <summary>
	/// For the SelectConditionBlock class to determine if it includes a property.
	/// Selects properties based on SelectConditionBlock.ConditionOperator.
	/// The Operator determines if the ConditionValues field is used.
	/// </summary>
	public class SelectConditionBlockIncludesProperty : IEntityStateIncludesProperty
	{
		public bool IncludeProperty(IEntitySource entitySource, string propertyName)
		{
			SelectConditionBlock conditionExpression = entitySource.Entity as SelectConditionBlock;
			if (conditionExpression == null)
				return false;
			switch (propertyName)
			{
				case nameof(SelectConditionBlock.Condition):
					return false;
				default:
					return true;
			}
		}
	}
}
