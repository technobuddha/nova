using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class NoteDocumentComponent : DocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public NoteDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, Note moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
        }
        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();

            Note note = ModuleComponent as Note;
            if (note.InternalNote == false)
            {
                foreach (string s in note.NoteString)
                {
                    CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, String.Empty, false, false);

                    paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.NoteTextRunStyle, s));
                    output.Add(paragraph);
                }
            }
            return output;
        }
    }
}
