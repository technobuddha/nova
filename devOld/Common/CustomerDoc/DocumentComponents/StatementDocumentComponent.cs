using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.CustomerDoc.FlowComponents;
using System;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class StatementDocumentComponent : DocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public StatementDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, Statement moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
        }

        private CustomerDocRuns GetCustomerDocumentContentForPrompt(Prompt prompt)
        {
            CustomerDocRuns runs = new CustomerDocRuns();
            char[] trimChars = { '[', ']' };

            if (prompt is DynamicPrompt)
            {
                DynamicPrompt dynamicPrompt = prompt as DynamicPrompt;
                runs.Add(new CustomerDocRun(DocxStyleFactory.VariableRunStyle, dynamicPrompt.Definition.Trim(trimChars)));
            }

            else if (prompt is StaticPrompt)
                runs.Add(new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, prompt.PromptText.Trim(trimChars)));

            else if (prompt is MarkedPromptComposite)
            {
                MarkedPromptComposite composite = prompt as MarkedPromptComposite;
                foreach (Fragment fragment in composite.Fragments)
                {
                    if (fragment is TextFragment)
                        runs.Add(new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, fragment.PromptText.Trim(trimChars)));
                    else
                    {
                        string promptText = fragment.PromptText.Trim(trimChars);
                        if (promptText.StartsWith("User ") || promptText.StartsWith("System ") || promptText.StartsWith("Question "))
                        {
                            int spaceIndex = promptText.IndexOf(' ');
                            promptText = promptText.Substring(spaceIndex + 1);
                        }
                        runs.Add(new CustomerDocRun(DocxStyleFactory.VariableRunStyle, promptText));
                    }
                }
            }
            return runs;
        }


        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();

            Statement statement = this.ModuleComponent as Statement;
            if (statement.Prompts != null)
            {
                CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, String.Empty, false, false);

                foreach (Prompt p in statement.Prompts)
                {
                    if ((p is MarkedLineBreak) || (p is LineBreak))
                    {
                        output.Add(paragraph);
                        paragraph = new CustomerDocParagraph(indentIndex, String.Empty, false, false);
                    }
                    else
                    {
                        CustomerDocRuns runs = GetCustomerDocumentContentForPrompt(p);
                        paragraph.Runs.AddRange(runs);
                    }
                }
                output.Add(paragraph);
            }

            return output;
        }
    }
}
