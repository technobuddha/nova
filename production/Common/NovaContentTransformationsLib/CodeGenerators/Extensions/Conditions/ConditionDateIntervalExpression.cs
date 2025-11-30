using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using System;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this ConditionDateIntervalExpression conditionDateIntervalExpression, CodeGenerator generator)
		{
			var	js		= new JS();
			var lookup	= generator.ResolveDefinition(conditionDateIntervalExpression.ConditionVariable);

			switch (conditionDateIntervalExpression.ConditionOperator)
			{
				case ConditionOperator.DATEINTERVALIS:
				case ConditionOperator.DATEINTERVALISATLEAST:
				case ConditionOperator.DATEINTERVALISWITHIN:
				{
					if(conditionDateIntervalExpression.ConditionValues == null || conditionDateIntervalExpression.ConditionValues.Count != 1)
						throw new Exception("Must have one ConditionValue");

					switch(conditionDateIntervalExpression.DateElements)
					{
						case ConditionIntervalDateElements.DATE:
						{
							js.AppendFormat
							(	"Date.IsDatesDifferenceMatch(Date.getElement({0}, '{2}'), Date.getElement({1}, '{2}'), '{3}', {4}, '{5}')",
								lookup,
								generator.ResolveDefinition(conditionDateIntervalExpression.ConditionValues[0]),
								ConditionDateElements.DATE,
								conditionDateIntervalExpression.ConditionOperator,
								conditionDateIntervalExpression.NumberOfDays,
								conditionDateIntervalExpression.RelationOperator
							);
							break;
						}

						case ConditionIntervalDateElements.DATEWITHOUTYEAR:
						{
							if(conditionDateIntervalExpression.ConditionOperator == ConditionOperator.DATEINTERVALISATLEAST)
								throw new ArgumentException("Date Interval Expression does not support AT LEAST operator when DateElement=DATEWITHOUTYEAR.");

							js.AppendFormat
							(	"Date.IsDatesWithoutYearDifferenceMatch(Date.getElement({0}, '{2}'), Date.getElement({1}, '{2}'), '{3}', {4}, '{5}')",
								lookup,
								generator.ResolveDefinition(conditionDateIntervalExpression.ConditionValues[0]),
								ConditionDateElements.DATE,
								conditionDateIntervalExpression.ConditionOperator,
								conditionDateIntervalExpression.NumberOfDays,
								conditionDateIntervalExpression.RelationOperator
							);
							break;
						}

						default:
						{
							return (conditionDateIntervalExpression as ConditionExpression).ToJS(generator);
						}
					}

					break;
				}
			}

			return js;
		}
	}
}
