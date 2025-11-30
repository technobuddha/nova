using System;
using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this GoTo goTo, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);

			if(module is FlowModule)
			{
				var target	= goTo.Target.Module;

				if(target is VoiceModule)
				{
					var vm			= target as VoiceModule;
					var methodName	= vm.Name.ToJSVariable();

					generator.CreateModuleMethod(methodName, vm.Components, vm, ignorePromptWarnings);

					if(vm is OutboundModule)
					{
						var ob	= vm as OutboundModule;
						generator.CreateModuleMethod(generator.ApplicationName("AnsweringMachine"), ob.AnsweringMachine, vm, ignorePromptWarnings);
					}
					else
					if(vm is InboundModule)
					{
						var ib	= vm as InboundModule;
						generator.CreateModuleMethod(generator.ApplicationName("EndOfCampaignMessage"), ib.EndOfCampaignMessage, vm, ignorePromptWarnings);
					}

					js.Append(tabs).Append(generator.CallMethod(methodName)).AppendLine(";");
				}
				else
					throw new FormatException("Only speech modules are allowed");
			}
			else
				js.Append(tabs).AppendLine(string.Format("//GOTO NOTE: {0}", goTo.Target.Name ?? goTo.Target.Reference.ToString()));

			return js;
		}
	}
}
