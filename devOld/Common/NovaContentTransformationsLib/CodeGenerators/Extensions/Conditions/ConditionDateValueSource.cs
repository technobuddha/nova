using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		internal static string ResolveConditionValue(this ConditionDateValueSource conditionDateValueSource, CodeGenerator generator, string source)
		{
			if(conditionDateValueSource == ConditionDateValueSource.DEFINITION)
				return generator.ResolveDefinition(source);
			else
				return source.ToJSString();
		}
	}
}
