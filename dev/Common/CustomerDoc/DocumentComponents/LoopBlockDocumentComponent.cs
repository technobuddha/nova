using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class LoopBlockDocumentComponent : DocumentComposite
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public LoopBlockDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, LoopBlock moduleComponent, DocumentComponent previousComponent ) : base(flowComponent, moduleComponent, previousComponent)
        {
            if (moduleComponent != null)
            {
                DocumentComponent previous = null;
                for (int i = 0; i < moduleComponent.LoopContents.Count; i++)
                {
                    DocumentComponent documentComponent = DocumentComponentFactory.Create(parentModuleName, iterateSubComponents, flowComponent, moduleComponent.LoopContents[i], previous);
                    Add(documentComponent);
                    previous = documentComponent;
                }
            }
        }
        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
           
            if (Components != null)
            {
                foreach ( DocumentComponent documentComponent in Components)
                {
                    CustomerDocParagraphs paragraphs = documentComponent.GetCustomerDocumentContent(indentIndex + 1, includeQuestionLabel, language);
                    output.AddRange(paragraphs);
                }
            }

            return output;
        }
    }
}
