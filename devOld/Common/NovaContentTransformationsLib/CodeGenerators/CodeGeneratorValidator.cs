using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.NovaDataAccess.Languages;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators
{
	public static class CodeGeneratorValidator
	{
		public static List<string> ValidateApplication(SpeechApplication application, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			List<string> errors = new List<string>();

			if (application != null)
			{
				List<ModuleComponent> referencedModules = new List<ModuleComponent>();
				Module flowModule = application.Flow.Module;

				foreach (List<ModuleComponent> components in flowModule.AllComponents.Values)
				{
					foreach (ModuleComponent component in components)
					{
						if (component is GoTo)
						{
							referencedModules.Add(component);
						}
					}
				}

				Module inbound = application.Inbound.Module;
				errors.AddRange(ValidateModule(application, inbound, continueIfMissingPrompts, continueIfMissingGrammars));

				Module outbound = application.Outbound.Module;
				errors.AddRange(ValidateModule(application, outbound, continueIfMissingPrompts, continueIfMissingGrammars));

				foreach (GoTo component in referencedModules)
				{
					IModuleReference module = component.Target;

					errors.AddRange(ValidateModule(application, module.Module, continueIfMissingPrompts, continueIfMissingGrammars));
				}
			}
			else
				errors.Add("Application not specified. Cannot validate application.");

			return errors;
		}

		private static List<string> ValidateModule(SpeechApplication application, Module module, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			List<string> errors = new List<string>();

			if (module != null)
			{
				if(module is VoiceModule)
				{
					VoiceModule	vm = module as VoiceModule;

					foreach(string lang in vm.AllComponents.Keys)
					{

						if(vm.AllComponents[lang].Count > 0 && (!vm.VoiceTalents.ContainsKey(lang) || string.IsNullOrWhiteSpace(vm.VoiceTalents[lang]) || VoiceTalentDataAccess.Load(vm.VoiceTalents[lang]) == null))
						{
							Language l	= LanguageDataAccess.Load(lang);
							errors.Add(string.Format("Module {0} has no voice talent assigned to language {1}", vm.Name, l == null ? lang : l.Name));
						}
					}
				}

				foreach (List<ModuleComponent> components in module.AllComponents.Values)
				{
					foreach (ModuleComponent component in components)
					{
						errors.AddRange(ValidateComponent(application, component, continueIfMissingPrompts, continueIfMissingGrammars));
					}
				}
			}
			else
				errors.Add("Module not specified. Cannot validate module.");

			return errors;
		}

		private static List<string> ValidateComponent(SpeechApplication application, ModuleComponent component, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			List<string> errors = new List<string>();
			if (component is Statement)
			{
				Statement statement = component as Statement;

				errors.AddRange(ValidatePromptList(application, statement.Prompts, "Statement", continueIfMissingPrompts, continueIfMissingGrammars));

			}
			else if (component is Question)
			{
				Question question = component as Question;

				errors.AddRange(ValidatePromptList(application, question.QuestionPrompt, "Question", continueIfMissingPrompts, continueIfMissingGrammars));

				if(question.QuestionType == QuestionType.Normal)
				{
					errors.AddRange(ValidatePromptList(application, question.PardonMe, "Pardon Me", continueIfMissingPrompts, continueIfMissingGrammars));
				}
				else
				if(question.QuestionType == QuestionType.Hold)
				{
					errors.AddRange(ValidatePromptList(application, question.HoldPrompt, null, continueIfMissingPrompts, continueIfMissingGrammars));
					errors.AddRange(ValidatePromptList(application, question.QuestionPrompt, null, continueIfMissingPrompts, continueIfMissingGrammars));
				}
			}
			else if (component is ModuleCase)
			{
				ModuleCase moduleCaseComponent = component as ModuleCase;
/* Consider this documentation. 
 * This is not added because its unnecessary right now because ValidateComponent does not look at Conditions.
 * If it is modified to support conditions, please include this.
				moduleCaseComponent.InitConditions();
*/			
				if (moduleCaseComponent.When != null)
				{
					foreach(ModuleComponent whenComponent in moduleCaseComponent.When)
					{
						errors.AddRange(ValidateComponent(application, whenComponent, continueIfMissingPrompts, continueIfMissingGrammars));
					}
				}
				if (moduleCaseComponent.Otherwise != null)
				{
					foreach (ModuleComponent otherwiseComponent in moduleCaseComponent.Otherwise)
					{
						errors.AddRange(ValidateComponent(application, otherwiseComponent, continueIfMissingPrompts, continueIfMissingGrammars));
					}
				}
			}
			else if (component is ConditionBlock)
			{
				ConditionBlock conditionBlockComponent = component as ConditionBlock;
				if (conditionBlockComponent.ConditionContents != null)
				{
					foreach (ModuleComponent conditionComponent in conditionBlockComponent.ConditionContents)
					{
						errors.AddRange(ValidateComponent(application, conditionComponent, continueIfMissingPrompts, continueIfMissingGrammars));
					}
				}
			}
			else if (component is LoopBlock)
			{
				LoopBlock loop = component as LoopBlock;

				if(loop.LoopContents != null)
				{
					foreach(ModuleComponent loopComponent in loop.LoopContents)
					{
						errors.AddRange(ValidateComponent(application, loopComponent, continueIfMissingPrompts, continueIfMissingGrammars));
					}
				}
			}
			else if (component is Transfer)
			{
				Transfer transfer = component as Transfer;

				errors.AddRange(ValidatePromptList(application, transfer.Intro, "Transfer Intro", continueIfMissingPrompts, continueIfMissingGrammars));
				errors.AddRange(ValidatePromptList(application, transfer.Intro, "Transfer Music", continueIfMissingPrompts, continueIfMissingGrammars));
				errors.AddRange(ValidatePromptList(application, transfer.Intro, null, continueIfMissingPrompts, continueIfMissingGrammars));

				if(transfer.TransferType == TransferType.TRANSFER_WHISPER || transfer.TransferType == TransferType.TRANSFER_INTERACTIVE)
				{
					errors.AddRange(ValidatePromptList(application, transfer.Intro, "Transfer Whisper", continueIfMissingPrompts, continueIfMissingGrammars));

					if(transfer.TransferType == TransferType.TRANSFER_INTERACTIVE)
					{
						errors.AddRange(ValidatePromptList(application, transfer.Intro, "Transfer Presence", continueIfMissingPrompts, continueIfMissingGrammars));
						errors.AddRange(ValidatePromptList(application, transfer.Intro, "Transfer PostAccept", continueIfMissingPrompts, continueIfMissingGrammars));
					}
				}
			}

			return errors;
		}

		private static List<string> ValidatePromptList(SpeechApplication application, PromptList promptList, string required, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			List<string>	errors	= new List<string>();

			if(required != null && (promptList == null || promptList.Count == 0))
			{
				if(continueIfMissingPrompts == false)
					errors.Add(string.Format("Required prompt is missing: {0}", required));
			}
			else
			{
				if(promptList.IsMarked || promptList.Count == 0)
				{
					foreach(Prompt prompt in promptList)
					{
						if (prompt is MarkedPromptBindable)
						{
							if (((prompt as MarkedPromptBindable).Bindings == null) && ((continueIfMissingPrompts == false)))
							{
								errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
							}
							else
							{
								foreach (PromptBinding pBinding in (prompt as MarkedPromptBindable).Bindings.Values)
								{
									if ((String.IsNullOrEmpty(pBinding.BoundAudioPrompt) == true) && (continueIfMissingPrompts == false))
									{
										errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
									}
								}
							}
						}
						if (prompt is MarkedPromptComposite)
						{
							// When DefinitionFragments have a RetrievableDefinition with InternalView null or empty string, it is an error
							foreach (var frag in ((MarkedPromptComposite)prompt).Fragments)
							{
								DefinitionFragment defFrag = frag as DefinitionFragment;
								if ((defFrag != null) && !String.IsNullOrWhiteSpace(defFrag.Definition))
								{
									Definition def = null;
									if (application.Definitions.TryGetValue(defFrag.Definition.ToLowerInvariant(), out def))
									{
										RetrievableDefinition retDef = def as RetrievableDefinition;
										if (retDef != null && retDef.RetrieveFrom == RetrieveFrom.Internal && String.IsNullOrWhiteSpace(retDef.InternalValue))
											errors.Add(String.Format("Prompt contains Definition with unassigned Internal Value field. Definition: {0}", retDef.Name));

									}
								}

							}
						}
					}
				}
				else
				if(required != null && continueIfMissingPrompts == false)
					errors.Add(string.Format("Unmarked prompt.  {0}: '{1}'", required, promptList.Text));
			}

			return errors;
		}
	}
}
