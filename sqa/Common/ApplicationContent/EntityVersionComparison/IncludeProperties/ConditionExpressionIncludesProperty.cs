using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties
{
	/// <summary>
	/// For the ConditionExpression class to determine if it includes a property.
	/// Selects properties based on ConditionExpression.ConditionOperator.
	/// The Operator determines if the ConditionValues field is used.
	/// </summary>
	public class ConditionExpressionIncludesProperty : IEntityStateIncludesProperty
	{
		public bool IncludeProperty(IEntitySource entitySource, string propertyName)
		{
			ConditionExpression conditionExpression = entitySource.Entity as ConditionExpression;
			if (conditionExpression == null)
				return false;
			switch (propertyName)
			{
				case nameof(ConditionExpression.ConditionVariable):
					return true;
				case nameof(ConditionExpression.ConditionOperator):
					return true;
				case nameof(ConditionExpression.ConditionValues):
					switch (conditionExpression.ConditionOperator)
					{
						case ConditionOperator.ISOPEN:
						case ConditionOperator.ISCLOSED:
						case ConditionOperator.EMPTY:
						case ConditionOperator.NOTEMPTY:
						case ConditionOperator.UNKNOWN:
							return false;
						default:
							return true;
					}
				case nameof(ConditionDateExpression.DateElements):
					return true;
				case nameof(ConditionDateExpression.ValueSource):
					return true;
				case nameof(ConditionDateIntervalExpression.NumberOfDays):
					return true;
				case nameof(ConditionDateIntervalExpression.RelationOperator):
					return true;
				default:
					throw new NotImplementedException();
			}
		}
	}
}
