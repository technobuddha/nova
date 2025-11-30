using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class ScriptSnippetDocumentComponent : DocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public ScriptSnippetDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, ScriptSnippet moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
        }
        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            return new CustomerDocParagraphs();
        }
    }
}
