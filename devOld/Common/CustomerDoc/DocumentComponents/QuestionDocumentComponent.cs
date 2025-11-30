using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.CustomerDoc.FlowComponents;
using System;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class QuestionDocumentComponent : DocumentComposite
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public QuestionDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, Question moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
        }

        /// <summary>
        /// Returns customer doc content (runs) for a prompt
        /// </summary>
        /// <param name="prompt">the prompts</param>
        /// <returns>list of customer doc runs</returns>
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
        /// <returns>list of customer doc paragraphs</returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string languagey)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            Question question = ModuleComponent as Question;
            CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.QuestionLabelRunStyle, question.QuestionLabel + ": "), String.Empty);

            if (question.QuestionPrompt != null)
            {
                if (PreviousModuleComponent.GetModuleComponent() is Statement)
                    paragraph.LineSpacingBefore = 40;

                foreach (Prompt p in question.QuestionPrompt)
                {
                    CustomerDocRuns runs = GetCustomerDocumentContentForPrompt(p);
                    paragraph.Runs.AddRange(runs);
                }
            }
            output.Add(paragraph);

            return output;
        }
    }
}
