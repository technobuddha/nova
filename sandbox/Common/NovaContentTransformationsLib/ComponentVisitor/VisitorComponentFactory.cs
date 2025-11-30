using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    public static class VisitorComponentFactory
    {
        public static VisitorComponent Create(ModuleComponent component, ModuleComponent previousComponent)
        {
            if (component is ModuleCase)
                return new CaseVisitorComponent(component as ModuleCase, previousComponent);

            if (component is ConditionBlock)
                return new ConditionVisitorComponent(component as ConditionBlock, previousComponent);

            if (component is GoTo)
                return new GoToVisitorComponent(component as GoTo, previousComponent);

            if (component is LoopBlock)
                return new LoopBlockVisitorComponent(component as LoopBlock, previousComponent);

            if (component is ModuleAction)
                return new ModuleActionVisitorComponent(component as ModuleAction, previousComponent);

            if (component is Note)
                return new NoteVisitorComponent(component as Note, previousComponent);

            if (component is Question)
                return new QuestionVisitorComponent(component as Question, previousComponent);

            if (component is Statement)
                return new StatementVisitorComponent(component as Statement, previousComponent);

            if (component is Transfer)
                return new TransferVisitorComponent(component as Transfer, previousComponent);

			if (component is ScriptSnippet)
				return new ScriptSnippetVisitorComponent(component as ScriptSnippet, previousComponent);
            return
                null;
        }

    }
}
