using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using System;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this ConditionDateExpression conditionDateExpression, CodeGenerator generator)
		{
			var		js		= new JS();
			var		lookup	= generator.ResolveDefinition(conditionDateExpression.ConditionVariable);

			switch(conditionDateExpression.ConditionOperator)
			{
				case ConditionOperator.DATEON:
				{
					if(conditionDateExpression.ConditionValues == null || conditionDateExpression.ConditionValues.Count == 0)
						throw new Exception("Operator ON must have one or more values");

					if(conditionDateExpression.ConditionValues.Count > 1)
					{
						js.Append("(");

						bool first = true;
						foreach (String value in conditionDateExpression.ConditionValues)
						{
							if (!first) js.Append(" || ");

							js.AppendFormat
							(	"Date.getElement({0}, '{2}') == Date.getElement({1},'{2}')",
								lookup,
								conditionDateExpression.ValueSource.ResolveConditionValue(generator, value),
								conditionDateExpression.DateElements
							);
							first = false;
						}

						js.Append(")");
					}
					else
					{
						js.AppendFormat
						(	"Date.getElement({0}, '{2}') == Date.getElement({1}, '{2}')",
							lookup,
							conditionDateExpression.ValueSource.ResolveConditionValue(generator, conditionDateExpression.ConditionValues[0]),
							conditionDateExpression.DateElements
						);
					}
					break;
				}

				case ConditionOperator.DATENOTON:
				{
					if(conditionDateExpression.ConditionValues == null || conditionDateExpression.ConditionValues.Count != 1)
						throw new Exception("Operator DATENOTON must have exactly one value");

					js.AppendFormat
					(	"Date.getElement({0}, '{2}') != Date.getElement({1}, '{2}')",
						lookup,
						conditionDateExpression.ValueSource.ResolveConditionValue(generator, conditionDateExpression.ConditionValues[0]),
						conditionDateExpression.DateElements
					);
					break;
				}

				case ConditionOperator.DATEAFTER:
				{
					if(conditionDateExpression.ConditionValues == null || conditionDateExpression.ConditionValues.Count != 1)
						throw new Exception("Operator DATEAFTER must have exactly one value");

					js.AppendFormat
					(	"Date.getElement({0}, '{2}') > Date.getElement({1}, '{2}')",
						lookup,
						conditionDateExpression.ValueSource.ResolveConditionValue(generator, conditionDateExpression.ConditionValues[0]),
						conditionDateExpression.DateElements
					);
					break;
				}

				case ConditionOperator.DATEONORAFTER:
				{
					if(conditionDateExpression.ConditionValues == null || conditionDateExpression.ConditionValues.Count != 1)
						throw new Exception("Operator DATEONORAFTER must have exactly one value");

					js.AppendFormat
					(	"Date.getElement({0}, '{2}') >= Date.getElement({1}, '{2}')",
						lookup,
						conditionDateExpression.ValueSource.ResolveConditionValue(generator, conditionDateExpression.ConditionValues[0]),
						conditionDateExpression.DateElements
					);
					break;
				}

				case ConditionOperator.DATEBEFORE:
				{
					if(conditionDateExpression.ConditionValues == null || conditionDateExpression.ConditionValues.Count != 1)
						throw new Exception("Operator DATEBEFORE must have exactly one value");

					js.AppendFormat
					(	"Date.getElement({0}, '{2}') < Date.getElement({1}, '{2}')",
						lookup,
						conditionDateExpression.ValueSource.ResolveConditionValue(generator, conditionDateExpression.ConditionValues[0]),
						conditionDateExpression.DateElements
					);
					break;
				}

				case ConditionOperator.DATEONORBEFORE:
				{
					if(conditionDateExpression.ConditionValues == null || conditionDateExpression.ConditionValues.Count != 1)
						throw new Exception("Operator DATEONORBEFORE must have exactly one value");

					js.AppendFormat
					(	"Date.getElement({0}, '{2}') <= Date.getElement({1}, '{2}')",
						lookup,
						conditionDateExpression.ValueSource.ResolveConditionValue(generator, conditionDateExpression.ConditionValues[0]),
						conditionDateExpression.DateElements
					);
					break;
				}

				default:
					return (conditionDateExpression as ConditionExpression).ToJS(generator);
			}

			return js;
		}
	}
}
