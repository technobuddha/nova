using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using System;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this ConditionExpression conditionExpression, CodeGenerator generator)
		{
			var	js		= new JS();
			var lookup	= generator.ResolveDefinition(conditionExpression.ConditionVariable);

			switch(conditionExpression.ConditionOperator)
			{
				case ConditionOperator.IS:
				{
					if(conditionExpression.ConditionValues == null || conditionExpression.ConditionValues.Count == 0)
						throw new Exception("Operator IS must have one or more values");

					if(conditionExpression.ConditionValues.Count > 1)
					{
						js.Append("(");
						bool first = true;
						foreach (String value in conditionExpression.ConditionValues)
						{
							if (!first) js.Append(" || ");

							js.AppendFormat("{0} == {1}", lookup, conditionExpression.GetFormattedValue(value));
							first = false;
						}
						js.Append(")");
					}
					else
					{
						js.AppendFormat("{0} == {1}", lookup, conditionExpression.GetFormattedValue(conditionExpression.ConditionValues[0]));
					}
					break;
				}

				case ConditionOperator.ISNOT:
				{
					if (conditionExpression.ConditionValues == null || conditionExpression.ConditionValues.Count != 1)
						throw new Exception("Operator ISNOT must have exactly one value");

					js.AppendFormat("{0} != {1}", lookup, conditionExpression.GetFormattedValue(conditionExpression.ConditionValues[0]));
					break;
				}

				case ConditionOperator.GREATERTHAN:
				{
					if (conditionExpression.ConditionValues == null || conditionExpression.ConditionValues.Count != 1)
						throw new Exception("Operator GREATERTHAN must have exactly one value");

					js.AppendFormat("{0} >  {1}", lookup, conditionExpression.GetFormattedValue(conditionExpression.ConditionValues[0]));
					break;
				}

				case ConditionOperator.GREATERTHANOREQUALTO:
				{
					if(conditionExpression.ConditionValues == null || conditionExpression.ConditionValues.Count != 1)
						throw new Exception("Operator GREATERTHANOREQUALTO must have exactly one value");

					js.AppendFormat("{0} >= {1}", lookup, conditionExpression.GetFormattedValue(conditionExpression.ConditionValues[0]));
					break;
				}

				case ConditionOperator.LESSTHAN:
				{
					if(conditionExpression.ConditionValues == null || conditionExpression.ConditionValues.Count != 1)
						throw new Exception("Operator LESSTHAN must have exactly one value");

					js.AppendFormat("{0} <  {1}", lookup, conditionExpression.GetFormattedValue(conditionExpression.ConditionValues[0]));
					break;
				}

				case ConditionOperator.LESSTHANOREQUALTO:
				{
					if(conditionExpression.ConditionValues == null || conditionExpression.ConditionValues.Count != 1)
						throw new Exception("Operator LESSTHANOEQUALTO must have exactly one value");

					js.AppendFormat("{0} <= {1}", lookup, conditionExpression.GetFormattedValue(conditionExpression.ConditionValues[0]));
					break;
				}

				case ConditionOperator.EMPTY:
				{
					if(conditionExpression.ConditionValues != null && conditionExpression.ConditionValues.Count != 0)
						throw new Exception("Operator EMPTY can not have values");

					js.AppendFormat("({0} === '' || {0} === null || {0} === undefined)", lookup, lookup, lookup);
					break;
				}

				case ConditionOperator.NOTEMPTY:
				{
					if(conditionExpression.ConditionValues != null && conditionExpression.ConditionValues.Count != 0)
						throw new Exception("Operator NOTEMPTY can not have values");

					js.AppendFormat("({0} !== '' && {0} !== null && {0} !== undefined)", lookup, lookup, lookup);
					break;
				}

				case ConditionOperator.ISOPEN:
				{
					if(conditionExpression.ConditionValues != null && conditionExpression.ConditionValues.Count != 0)
						throw new Exception("Operator ISOPEN can not have values");

					js.AppendFormat("{0}", lookup);
					break;
				}

				case ConditionOperator.ISCLOSED:
				{
					if(conditionExpression.ConditionValues != null && conditionExpression.ConditionValues.Count != 0)
						throw new Exception("Operator ISCLOSED can not have values");

					js.AppendFormat("!{0}", lookup);
					break;
				}
			}

			return js;
		}
	}
}
