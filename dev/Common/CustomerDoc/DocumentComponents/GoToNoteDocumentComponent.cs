using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Text;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class GoToNoteDocumentComponent : DocumentComponent
    {
        private char[] trimChars = { '[', ']' };
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public GoToNoteDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, GoTo moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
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

            GoTo gotoNote = ModuleComponent as GoTo;
            string moduleName = String.Empty;

            if ( gotoNote.Target != null )
                moduleName = gotoNote.Target.Module.Name.Trim(trimChars);
            CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.GoToNoSpellCheckRunStyle, "Go to: ", moduleName + GetModuleLanguageSuffix(language), false), String.Empty, false, false, false);
            paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ExitModuleRunStyle, moduleName + GetModuleLanguageSuffix(language), moduleName + GetModuleLanguageSuffix(language), true));
            output.Add(paragraph);

            return output;
        }

        private string GetModuleLanguageSuffix(string language)
        {
            StringBuilder sb = new StringBuilder();
            if (language != string.Empty)
            {
                sb.Append(" (");
                sb.Append(language);
                sb.Append(")");
            }
            return sb.ToString();
        }
    }
}
