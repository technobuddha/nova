using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal  static partial class Extensions
	{
		internal static JS ToJS(this Condition condition, CodeGenerator generator)
		{
			if(condition is ConditionDateExpression)
				return (condition as ConditionDateExpression).ToJSCode(generator);
			else
			if(condition is ConditionDateIntervalExpression)
				return (condition as ConditionDateIntervalExpression).ToJSCode(generator);
			else
			if(condition is ConditionExpression)
				return (condition as ConditionExpression).ToJSCode(generator);
			else
			if(condition is ConditionGroup)
				return (condition as ConditionGroup).ToJSCode(generator);
			else
				return null;
		}
	}
}
