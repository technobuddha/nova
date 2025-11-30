using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.CustomerDoc.FlowComponents;
using System;

namespace Eliza.CustomerDoc.DocumentComponents
{

    public class TransferDocumentComponent : DocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public TransferDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, Transfer moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
        }
        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            char[] trimChars = { '[', ']' };
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.TransferRunStyle, "Transfer: "), String.Empty);

            Transfer transfer = ModuleComponent as Transfer;

            if ( transfer.TransferType == TransferType.TRANSFER_LIVEAGENT)
            {
                if (String.IsNullOrEmpty(transfer.LiveAgentApplication) == false )
                    paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TransferRunStyle, transfer.LiveAgentApplication + ": "));
            }
            foreach (Prompt prompt in transfer.Intro)
            {
                if (prompt is DynamicPrompt)
                {
                    DynamicPrompt dynamicPrompt = prompt as DynamicPrompt;
                    paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.VariableRunStyle, dynamicPrompt.Definition.Trim(trimChars)));
                }

                else if (prompt is StaticPrompt)
                    paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, prompt.PromptText.Trim(trimChars)));

                else if (prompt is MarkedPromptComposite)
                {
                    MarkedPromptComposite composite = prompt as MarkedPromptComposite;
                    foreach (Fragment fragment in composite.Fragments)
                    {
                        if (fragment is TextFragment)
                            paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, fragment.PromptText.Trim(trimChars)));
                        else
                        {
                            string promptText = fragment.PromptText.Trim(trimChars);
                            if (promptText.StartsWith("User ") || promptText.StartsWith("System ") || promptText.StartsWith("Question "))
                            {
                                int spaceIndex = promptText.IndexOf(' ');
                                promptText = promptText.Substring(spaceIndex + 1);
                            }
                            paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.VariableRunStyle, promptText));
                        }
                    }
                }
            }
            output.Add(paragraph);
            return output;
        }
    }

}
