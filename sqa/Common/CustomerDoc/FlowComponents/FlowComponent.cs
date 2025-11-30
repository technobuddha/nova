using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.DocumentComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class FlowComponent : DocumentComponent
    {
        public FlowComponent() : base(null, null)
        {

        }

        public FlowComponent(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base(null, moduleComponent)
        {
            ParentModuleName = parentModuleName;
            PreviousComponent = previousFlowComponent;
            DocumentContentComponent = DocumentComponentFactory.Create(parentModuleName, iterateSubComponents, this, moduleComponent, null);
        }

        public string ParentModuleName { get; protected set; }

        public DocumentComponent DocumentContentComponent { get; private set; }
        public FlowComponent ParentComponent { get; private set; }
        public FlowComponent NextComponent { get; private set; }
        public FlowComponent PreviousComponent { get; private set; }

        public virtual FlowComponent GetNextFlowComponent(ConditionBlock condition)
        {
            return NextComponent;
        }

        public void SetNextFlowComponent(FlowComponent component)
        {
            NextComponent = component;
        }

        public virtual FlowComponent GetPreviousFlowComponent()
        {
            return PreviousComponent;
        }

        public void SetParentFlowComponent(FlowComponent component)
        {
            ParentComponent = component;
        }

        public virtual Dictionary<FlowComponent, string> BuildReferencedModulesList()
        {
            return new Dictionary<FlowComponent, string>();
        }

        public virtual CustomerDocParagraphs GetCustomerDocumentFlowContent(bool outerModule, int indentIndex, bool includeQuestionLabel, string language)
        {
            return new CustomerDocParagraphs();
        }

        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            return DocumentContentComponent.GetCustomerDocumentContent(indentIndex, includeQuestionLabel, language);
        }
    }
}
