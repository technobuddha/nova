using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using System;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this ModuleAction moduleAction, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);

			switch(moduleAction.ActionType)
			{
				case ModuleActionType.EndCall:
				{
					js.Append(tabs).AppendLine("throw new Error(0, 'E_APPHANGUP');");
					break;
				}

				case ModuleActionType.ExitModule:
				{
					js.Append(tabs).AppendLine("return;");
					break;
				}

				case ModuleActionType.ExitLoop:
				{
					js.Append(tabs).AppendLine("break;");
					break;
				}

				case ModuleActionType.GetUsersByMrn:
				{
					if(moduleAction.ActionDefinition == null)
						throw new Exception("Action GetUsersByMrn must have a parameter");

					js.Append(tabs).AppendFormat("application.UserRepository.GetValidatedUsersByMrn({0});", generator.ResolveDefinition(moduleAction.ActionDefinition)).AppendLine();
					break;
				}

				case ModuleActionType.GetUsersByPhone:
				{
					if(moduleAction.ActionDefinition == null)
						throw new Exception("Action GetUsersByMrn must have a parameter");

					js.Append(tabs).AppendFormat("application.UserRepository.GetValidatedUsersByPhone({0});", generator.ResolveDefinition(moduleAction.ActionDefinition)).AppendLine();
					break;
				}

				case ModuleActionType.Hold:
				{
					if(moduleAction.ActionValue == null)
						throw new Exception("Action Hold must have a parameter");

					js.Append(tabs).Append(moduleAction.ActionValue.ToJSComment(ignorePromptWarnings)).AppendLine();
					js.Append(tabs).AppendFormat("HOLD({0})", moduleAction.ActionValue.ToJSCode(generator, moduleAction.ID)).AppendLine(";");
					break;
				}

				case ModuleActionType.SetCallResult:
				{
					if(moduleAction.CallResult == CallResult.UNKNOWN)
						throw new Exception("Action SetCallResult must have a parameter");

					js.Append(tabs).AppendFormat("TheAgent.result = '{0}';", moduleAction.CallResult.ToString()).AppendLine();
					break;
				}

				case ModuleActionType.SetDefinition:
				{
					if(moduleAction.ActionDefinition == null || moduleAction.ActionValue == null)
						throw new Exception("Action SetDefinition must have a target and a parameter");

					var def	= generator.Definition(moduleAction.ActionDefinition);
					if(def != null)
					{
						if(def is PromptBuilder)
						{
							switch(moduleAction.Operator)
							{
								case ActionOperator.TO:
								{
									js.Append(tabs)
									.Append("this.Definitions[")
									.Append(moduleAction.ActionDefinition.ToJSString())
									.Append("] = [ function(that) { return ")
									.Append(moduleAction.ActionValue.ToJSCode(generator).Replace("this.", "that."))
									.AppendLine("; } ];");
									break;
								}

								case ActionOperator.APPEND_WITH:
								{
									js.Append(tabs)
									.Append("this.Definitions[")
									.Append(moduleAction.ActionDefinition.ToJSString())
									.Append("].push( function(that) { return ")
									.Append(moduleAction.ActionValue.ToJSCode(generator).Replace("this.", "that."))
									.AppendLine("; } );");
									break;
								}

								case ActionOperator.PREPEND_WITH:
								{
									js.Append(tabs)
									.Append("this.Definitions[")
									.Append(moduleAction.ActionDefinition.ToJSString())
									.Append("].unshift( function(that) { return ")
									.Append(moduleAction.ActionValue.ToJSCode(generator)).Replace("this.", "that.")
									.AppendLine("; } );");
									break;
								}
							}
						}
						else
						{
							js.Append(tabs).AssignThis
							(	string.Format("Definitions[{0}]", moduleAction.ActionDefinition.ToJSString()),
								moduleAction.ActionValue.ToString(generator)
							);
						}
					}
					else
						throw new Exception(string.Format($"Definition '{moduleAction.ActionDefinition}' is not defined."));
					break;
				}

				case ModuleActionType.SetLanguage:
				{
					if(moduleAction.Language == null)
						throw new Exception("Action SetLanauge must have a language");

					js.Append(tabs).Append("this.Language = ").Append(moduleAction.Language.ToJSString()).AppendLine(";");
					if(!(module is FlowModule))
						js.Append(tabs).AppendLine("return;");
					break;
				}

				case ModuleActionType.SetNextInboundUser:
				{
					js.Append(tabs).AppendLine("application.Current.SetNextInboundUser();");
					break;
				}

				case ModuleActionType.ResetUser:
				{
					js.Append(tabs).AppendLine("application.ResetUser();");
					break;
				}

				case ModuleActionType.StarTransfer:
				{
					if(moduleAction.Target == null)
					{
						js.Append(tabs).AppendLine("StarKeyAgent.Deactivate();");
						js.Append(tabs).AppendLine("this.StarTransferModule = null;");
					}
					else
					{
						var vm			= moduleAction.Target.Module as VoiceModule;
						var methodName	= vm.Name.ToJSVariable();

						generator.CreateModuleMethod(methodName, vm.Components, vm, ignorePromptWarnings);
						js.Append(tabs).AppendLine("StarKeyAgent.Activate();");
						js.Append(tabs).Append("this.StarTransferModule = this.").Append(methodName).AppendLine(";");
					}
					break;
				}


				case ModuleActionType.UNKNOWN:
				default:
					throw new Exception("Action UNKNOWN");
			}

			return js;
		}

	//    protected ModuleAction ModuleComponent { get; set; }

	}
}


