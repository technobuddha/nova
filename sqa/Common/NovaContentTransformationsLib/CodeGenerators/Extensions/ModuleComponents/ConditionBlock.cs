using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		internal static JS ToJSCode(this ConditionBlock conditionBlock, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);

			js.Append(tabs).Append("if(").Append(conditionBlock.Condition.ToJS(generator)).AppendLine(")");
			js.Append(tabs).AppendLine("{");
			if(conditionBlock.ConditionContents == null || conditionBlock.ConditionContents.Count == 0)
				js.Append(tabs).AppendLine("\t// No content specified for this branch. This branch might have been added for readability. ");
			else
			{
				foreach(ModuleComponent mc in conditionBlock.ConditionContents)
					js.Append(mc.ToJS(generator, module, language, indent + 1, ignorePromptWarnings));
			}
			js.Append(tabs).AppendLine("}");

			return js;
		}
	}
}
