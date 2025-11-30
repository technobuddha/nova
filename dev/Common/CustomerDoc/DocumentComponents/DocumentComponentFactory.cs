using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public static class DocumentComponentFactory
    {
        public static DocumentComponent Create(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, ModuleComponent component, DocumentComponent previousComponent )
        {
            DocumentComponent documentComponent = null;

            if (component is ModuleCase)
                documentComponent = new CaseDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as ModuleCase, previousComponent);

				else if (component is SelectConditionBlock)	// NOTE: Subclass of ConditionBlock, so always place before ConditionBLock
                documentComponent = new SelectConditionBlockDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as SelectConditionBlock, previousComponent);

            else if (component is ConditionBlock)
                documentComponent = new ConditionDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as ConditionBlock, previousComponent);

            else if ((component is GoTo) && (String.Compare(parentModuleName, "Outbound Greeting", true) != 0) && (flowComponent is OutboundGreetingFlowComponent))   // order is important because OutboundGreetingFlowComponent is a GoToFlowComponent
                documentComponent = new OutboundGreetingDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as GoTo, previousComponent);

            else if ((component is GoTo) && (String.Compare(parentModuleName, "Inbound Greeting", true) != 0) && (flowComponent is InboundGreetingFlowComponent))   // order is important because OutboundGreetingFlowComponent is a GoToFlowComponent
                documentComponent = new InboundGreetingDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as GoTo, previousComponent);

            else if ((component is GoTo) && String.Compare(parentModuleName, "flow", true) != 0)
                documentComponent = new GoToNoteDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as GoTo, previousComponent);

            else if ((component is GoTo) && (flowComponent is GoToFlowComponent))
                documentComponent = new GoToDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as GoTo, previousComponent);

            else if (component is LoopBlock)
                documentComponent = new LoopBlockDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as LoopBlock, previousComponent);

            else if (component is ModuleAction)
                documentComponent = new ModuleActionDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as ModuleAction, previousComponent);

            else if (component is Note)
                documentComponent = new NoteDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as Note, previousComponent);

            else if (component is Question)
            {
                Question question = (component as Question);
                if ( question.QuestionType == QuestionType.Hold )
                    documentComponent = new HoldDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, question, previousComponent);
                else
                    documentComponent = new QuestionDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, question, previousComponent);
            }
            else if (component is Statement)
                documentComponent = new StatementDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as Statement, previousComponent);

            else if (component is Transfer)
                documentComponent = new TransferDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as Transfer, previousComponent);

            else if (component is ScriptSnippet)
                documentComponent = new ScriptSnippetDocumentComponent(parentModuleName, iterateSubComponents, flowComponent, component as ScriptSnippet, previousComponent);

            else if ((documentComponent != null) && (previousComponent != null) && (previousComponent.GetNextComponent() == null))
                previousComponent.SetNextComponent(documentComponent);

            return documentComponent;
        }

    }
}
