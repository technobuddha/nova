using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class HoldDocumentComponent : DocumentComposite
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public HoldDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, Question moduleComponent, DocumentComponent previousComponent ) : base(flowComponent, moduleComponent, previousComponent)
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
            Question question = ModuleComponent as Question;


            if ((question.QuestionPrompt != null) && (question.QuestionPrompt.Count > 0) )
            {
                CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.QuestionLabelRunStyle, "HOLD: "), String.Empty);
                foreach (Prompt p in question.QuestionPrompt)
                {
                    CustomerDocRuns runs = GetCustomerDocumentContentForPrompt(p);
                    paragraph.Runs.AddRange(runs);
                }
                output.Add(paragraph);
            }


            if ((question.HoldPrompt != null) && (question.HoldPrompt.Count > 0) )
            {
                CustomerDocParagraph paragraph2 = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.QuestionLabelRunStyle, "INTRO: "), String.Empty);
                foreach (Prompt p in question.HoldPrompt)
                {
                    CustomerDocRuns runs = GetCustomerDocumentContentForPrompt(p);
                    paragraph2.Runs.AddRange(runs);
                }
                output.Add(paragraph2);
            }


            if ((question.ReadyPrompt != null) && (question.ReadyPrompt.Count > 0))
            {
                CustomerDocParagraph paragraph3 = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.QuestionLabelRunStyle, "READY: "), String.Empty);
                foreach (Prompt p in question.ReadyPrompt)
                {
                    CustomerDocRuns runs = GetCustomerDocumentContentForPrompt(p);
                    paragraph3.Runs.AddRange(runs);
                }
                output.Add(paragraph3);
            }
            return output;
        }
    }
}
