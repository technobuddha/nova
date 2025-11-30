using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this ModuleCase moduleCase, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);
			var first	= true;
			moduleCase.InitConditions();

			if(moduleCase.When != null)
			{
				foreach(ConditionBlock cb in moduleCase.When)
				{
					if(!first)
						js.Append(tabs).AppendLine("else");
					js.Append(cb.ToJS(generator, module, language, indent, ignorePromptWarnings));
					first = false;
				}
			}

			if(moduleCase.Otherwise != null && moduleCase.Otherwise.Count > 0)
			{
				if(!first)
				{
					js.Append(tabs).AppendLine("else");
					js.Append(tabs).AppendLine("{");
					++indent;
				}

				foreach(ModuleComponent mc in moduleCase.Otherwise)
					js.Append(mc.ToJS(generator, module, language, indent, ignorePromptWarnings));

				if(!first)
				{
					js.Append(tabs).AppendLine("}");
					--indent;
				}
				first = false;
			}

			return js;
		}
	}
}
