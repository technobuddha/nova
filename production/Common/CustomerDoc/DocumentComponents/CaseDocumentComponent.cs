using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    /// <summary>
    /// Module Case document component.
    /// It also supports ModuleSelect, which does not contribute anything itself but
    /// its child SelectConditionBlocks are generated.
    /// </summary>
    public class CaseDocumentComponent : DocumentComposite
    {
        protected List<DocumentComponent> OtherwiseComponents = new List<DocumentComponent>();

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public CaseDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, ModuleCase moduleComponent, DocumentComponent previousComponent ) : base(flowComponent, moduleComponent, previousComponent)
        {
	         moduleComponent.InitConditions();
            if (moduleComponent.When != null)
            {
                DocumentComponent previous = this;
                foreach (ModuleComponent component in moduleComponent.When)
                {
                    DocumentComponent documentComponent = DocumentComponentFactory.Create(parentModuleName, iterateSubComponents, flowComponent, component, previous);
                    Add(documentComponent);
                    previous = documentComponent;
                }
            }
            if (moduleComponent.Otherwise != null)
            {
                DocumentComponent previous = this;
                foreach (ModuleComponent component in moduleComponent.Otherwise)
                {
                    DocumentComponent documentComponent = DocumentComponentFactory.Create(parentModuleName, iterateSubComponents, flowComponent, component, previous);
                    OtherwiseComponents.Add(documentComponent);
                    previous = documentComponent;
                }
            }
        }

        private bool AllWhensReferencePreviousQuestionVariable()
        {
            bool retval = true;
            if (PreviousModuleComponent.GetModuleComponent() is Question)
            {
                string questionLabel = (PreviousModuleComponent.GetModuleComponent() as Question).QuestionLabel;
                foreach (ConditionBlock conditionBlock in (ModuleComponent as ModuleCase).When)
                {
                    Condition condition = conditionBlock.Condition;
                    if (condition is ConditionExpression)
                    {
                        ConditionExpression expression = condition as ConditionExpression;
                        string label = expression.ConditionVariable.ToString();
                        if (expression.ConditionVariable.ToString().ToLower().StartsWith("question "))
                            label = expression.ConditionVariable.ToString().Substring(9);

                        if (label != questionLabel)
                        {
                            retval = false;
                            break;
                        }
                    }
                    else
                    {
                        ConditionGroup conditionGroup = condition as ConditionGroup;
                        foreach (Condition cond in conditionGroup.Conditions)
                        {
                            
                        }
                    }
                }
            }
            else
                retval = false;

            return retval;
        }
 
        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            bool all = AllWhensReferencePreviousQuestionVariable();
            int indentLevel = indentIndex;
            if (all == true)
                indentLevel++;
            foreach (DocumentComponent component in Components)
            {
                CustomerDocParagraphs whenOutput = component.GetCustomerDocumentContent(indentLevel, all, language);
                if ( all == true)
                {
                    foreach(CustomerDocRun run in whenOutput[0].Runs)
                    {
                        run.StyleName = DocxStyleFactory.QuestionLabelRunStyle;
                    }
                }
        
                output.AddRange(whenOutput);
                output.Add(new CustomerDocParagraph(indentLevel, new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, string.Empty), String.Empty));
            }
            if (OtherwiseComponents.Count > 0)
            {
                if (all == true)
                    output.Add(new CustomerDocParagraph(indentLevel, new CustomerDocRun(DocxStyleFactory.QuestionLabelRunStyle, "Otherwise:"), String.Empty));
                else
                    output.Add(new CustomerDocParagraph(indentLevel, new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, "Otherwise:"), String.Empty));

                foreach (DocumentComponent component in OtherwiseComponents)
                    output.AddRange(component.GetCustomerDocumentContent(indentLevel + 1, false, language));

                output.Add(new CustomerDocParagraph(indentLevel, new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, string.Empty), String.Empty));
            }
            return output;
        }
    }
}
