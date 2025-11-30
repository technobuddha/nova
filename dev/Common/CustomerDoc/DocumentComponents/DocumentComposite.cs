using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class DocumentComposite : DocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public DocumentComposite(FlowComponent flowComponent,  ModuleComponent moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
        }
        protected override void Add(DocumentComponent documentComponent)
        {
            Components.Add(documentComponent);
        }
        protected override void Remove(DocumentComponent documentComponent)
        {
            Components.Remove(documentComponent);
        }

        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            foreach (DocumentComponent component in Components)
            {
                output.AddRange(component.GetCustomerDocumentContent(indentIndex + 1, includeQuestionLabel, language));
            }

            return output;
        }
    }
}
