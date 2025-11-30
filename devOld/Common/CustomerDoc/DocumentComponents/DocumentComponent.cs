using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public delegate void GetReferencedModuleCallback(ref List<ModuleComponent> referencedModules);

    /// <summary>
    /// Document component
    /// </summary>
    public abstract class DocumentComponent
    {
        protected ModuleComponent ModuleComponent;
        protected FlowComponent FlowComponent;
        protected DocumentComponent PreviousModuleComponent;
        protected DocumentComponent NextModuleComponent;
        public List<DocumentComponent> Components = new List<DocumentComponent>();

        public DocumentComponent(FlowComponent flowComponent, ModuleComponent moduleComponent)
        {
            FlowComponent = flowComponent;
            ModuleComponent = moduleComponent;
        }
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        /// <param name="previousComponent">previous module component for this item</param>
        public DocumentComponent(FlowComponent flowComponent, ModuleComponent moduleComponent, DocumentComponent previousComponent)
        {
            FlowComponent = flowComponent;
            ModuleComponent = moduleComponent;
            PreviousModuleComponent = previousComponent;
            if (PreviousModuleComponent != null)
                PreviousModuleComponent.NextModuleComponent = this;
        }

        public ModuleComponent GetModuleComponent()
        {
            return ModuleComponent;
        }

        protected virtual void Add(DocumentComponent documentComponent)
        {
            Components.Add(documentComponent);
        }

        protected virtual void Remove(DocumentComponent documentComponent)
        {
            Components.Remove(documentComponent);
        }

        public virtual DocumentComponent GetNextComponent()
        {
            return NextModuleComponent;
        }

        public virtual void SetNextComponent(DocumentComponent documentComponent)
        {
            NextModuleComponent = documentComponent;
        }

        public virtual DocumentComponent GetPreviousComponent()
        {
            return PreviousModuleComponent;
        }

        public virtual CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            return null;
        }
    }
}
