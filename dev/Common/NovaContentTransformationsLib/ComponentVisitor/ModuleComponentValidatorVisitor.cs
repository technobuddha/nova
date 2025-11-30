using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.NovaDataAccess.Modules;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
	public class ModuleComponentValidatorVisitor : ComponentVisitor
	{
		List<VisitorComponent> Components = new List<VisitorComponent>();

		List<string> Errors = new List<string>();
		bool ContinueIfMissingPrompts = false;
		public ModuleComponentValidatorVisitor(List<GoTo> goToComponents, bool continueIfMissingPrompts)
		{
			ContinueIfMissingPrompts = continueIfMissingPrompts;
			ModuleComponent previousComponent = null;

			foreach (GoTo goTo in goToComponents)
			{
				Module module = ModuleDataAccess.Load(goTo.Target.Reference);
				foreach (List<ModuleComponent> components in module.AllComponents.Values)
				{
					foreach (ModuleComponent mc in components)
					{
						VisitorComponent component = VisitorComponentFactory.Create(mc, previousComponent);
						Components.Add(component);
						previousComponent = mc;
					}
				}
			}
		}
		public List<string> ValidateComponents()
		{
			foreach (VisitorComponent vc in Components)
			{
				vc.Accept(this);
			}
			return Errors;
		}
		public override void Visit(GoTo goTo)
		{

		}
		public override void Visit(ModuleCase moduleCase)
		{

		}
		public override void Visit(ConditionBlock condition)
		{
		}
		public override void Visit(LoopBlock loopBlock)
		{
		}
		public override void Visit(ModuleAction moduleAction)
		{
		}
		public override void Visit(Note note)
		{
		}
		public override void Visit(Question question)
		{
			foreach (Prompt prompt in question.QuestionPrompt)
			{
				if (prompt is MarkedPromptBindable)
				{
					if ((prompt as MarkedPromptBindable).Bindings == null)
					{
						Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
					}
					else
					{
						foreach (PromptBinding pBinding in (prompt as MarkedPromptBindable).Bindings.Values)
						{
							if ((String.IsNullOrEmpty(pBinding.BoundAudioPrompt) == true) )
							{
								Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));

							}
						}
					}
				}
				else
				{
					Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
				}
			}

			if(question.PardonMes != null)
			{
				foreach(PromptList pardonMe in question.PardonMes)
				{
					foreach (Prompt prompt in pardonMe)
					{
						if (prompt is MarkedPromptBindable)
						{
							if ((prompt as MarkedPromptBindable).Bindings == null)
							{
								Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
							}
							else
							{
								foreach (PromptBinding pBinding in (prompt as MarkedPromptBindable).Bindings.Values)
								{
									if ((String.IsNullOrEmpty(pBinding.BoundAudioPrompt) == true))
									{
										Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));

									}
								}
							}
						}
						else
						{
							Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
						}
					}
				}
			}
		}
		public override void Visit(ScriptSnippet scriptSnippet)
		{
		}
		public override void Visit(Statement statement)
		{
			foreach (Prompt prompt in statement.Prompts)
			{
				if (prompt is MarkedPromptBindable)
				{
					if ((prompt as MarkedPromptBindable).Bindings == null)
					{
						Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
					}
					else
					{
						foreach (PromptBinding pBinding in (prompt as MarkedPromptBindable).Bindings.Values)
						{
							if ((String.IsNullOrEmpty(pBinding.BoundAudioPrompt) == true))
							{
								Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));

							}
						}
					}
				}
				else
				{
					Errors.Add(String.Format("Unbound prompt. Text: {0}", prompt.PromptText));
				}
			}
		}

		public override void Visit(Transfer transfer)
		{
		}

		public List<string> GetErrors()
		{
			return Errors;
		}
	}
}
