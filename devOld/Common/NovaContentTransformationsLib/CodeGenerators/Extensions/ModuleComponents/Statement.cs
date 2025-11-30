using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this Statement statement, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);

			js.Append(tabs).Append(statement.Prompts.ToJSComment(ignorePromptWarnings)).AppendLine();
			js.Append(tabs).AppendFormat("SAY({0})", statement.Prompts.ToJSCode(generator, statement.ID)).AppendLine(";");

			return js;
		}
	}
}
