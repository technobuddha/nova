using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this ScriptSnippet scriptSnippet, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);

			if(string.IsNullOrWhiteSpace(scriptSnippet.FunctionName))
				js.AppendLine("// WARNING: Failed to assign a function name to a custom script. The script would have appeared here.");
			else
			{
				var cleanFunctionName	= string.Format("CustomScript_{0}", scriptSnippet.FunctionName.ToJSVariable());

				generator.AddHelperMethod
				(	cleanFunctionName,
					() =>
					{
						var helperMethod		= new JS();

						helperMethod.FunctionHeader(cleanFunctionName);
						if(!string.IsNullOrWhiteSpace(scriptSnippet.Description))
						{
							helperMethod.AppendLine("\t// FUNCTION DESCRIPTION:");
							helperMethod.Append("\t// ").AppendLine(scriptSnippet.Description).AppendLine();
						}
						helperMethod.Append("\t");
						helperMethod.AppendLine(scriptSnippet.ScriptContent.Replace("\r", "\t\r"));
						helperMethod.FunctionFooter();

						return helperMethod;
					}
				);

				js.Append(tabs);
				js.Append(generator.CallMethod(cleanFunctionName)).AppendLine(";");
			}

			return js;
		}
	}
}
