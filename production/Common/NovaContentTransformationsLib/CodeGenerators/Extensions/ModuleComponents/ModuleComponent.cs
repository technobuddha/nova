using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal  static partial class Extensions
	{
		internal static	JS	ToJS(this ModuleComponent component, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			if(component is ConditionBlock)
				return (component as ConditionBlock).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is GoTo)
				return (component as GoTo).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is LoopBlock)
				return (component as LoopBlock).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is ModuleAction)
				return (component as ModuleAction).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is ModuleCase)
				return (component as ModuleCase).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is Note)
				return (component as Note).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is Question)
				return (component as Question).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is ScriptSnippet)
				return (component as ScriptSnippet).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is Statement)
				return (component as Statement).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
			if(component is Transfer)
				return (component as Transfer).ToJSCode(generator, module, language, indent, ignorePromptWarnings);
			else
				return null;
		}
	}
}
