using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Reflection;
using System.Text;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class ConditionDocumentComponent : DocumentComposite
    {

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public ConditionDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, ConditionBlock moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
            if (moduleComponent.ConditionContents != null)
            {
                DocumentComponent previous = this;
                foreach (ModuleComponent component in moduleComponent.ConditionContents)
                {
                    DocumentComponent documentComponent = DocumentComponentFactory.Create(parentModuleName, iterateSubComponents, flowComponent, component, previous);
                    Add(documentComponent);
                    previous = documentComponent;
                }
            }
        }

        /// <summary>
        /// Gets content for a ConditionExpression
        /// </summary>
        /// <param name="condition">condition to get content for</param>
        /// <returns></returns>
        private CustomerDocRuns GetConditionExpressionContent(ConditionExpression condition, bool excludeQuestionLabel, bool isBulleted)
        {
            CustomerDocRuns runs = new CustomerDocRuns();
            string styleName = DocxStyleFactory.ConditionRunStyle;
            if (isBulleted == true)
                styleName = DocxStyleFactory.ConditionBulletsRunStyle;

            string conditionVariable = ConditionDisplayableValue.GetCleanedVariableName(condition.ConditionVariable.ToString());

            if (excludeQuestionLabel == false)
            {
                runs.Add(new CustomerDocRun(styleName, conditionVariable));
                runs.Add(new CustomerDocRun(styleName, ": "));
            }
            string conditionOperator = ConditionDisplayableValue.GetEnumDescription(condition.ConditionOperator); //condition.ConditionOperator.ToString();
            const string isString = "is";
            if (condition.ConditionOperator.ToString().ToLower() != isString)
            {
                if (condition.ConditionOperator.ToString().ToLower().StartsWith(isString) == true)
                    conditionOperator = condition.ConditionOperator.ToString().Substring(isString.Length);
                runs.Add(new CustomerDocRun(styleName, conditionOperator + " "));
            }
            int i = 0;
            foreach (string value in condition.ConditionValues)
            {
                if (String.Compare(value, "default", true) != 0)
                {
                    string s = ConditionDisplayableValue.GetConditionAsString(condition, value);
               
                    if (i > 0)
                        runs.Add(new CustomerDocRun(styleName, " OR "));

                    runs.Add(new CustomerDocRun(styleName, s));
                    i++;
                }
            }
            if (excludeQuestionLabel == true)
                runs.Add(new CustomerDocRun(styleName, ": "));
            return runs;
        }
  
        /// <summary>
        /// Gets content for a ConditionGroup
        /// </summary>
        /// <param name="condition">condition to get content for</param>
        /// <returns></returns>
        private CustomerDocParagraphs GetConditionGroupContent(ConditionGroup conditionGroup, int indentIndex, bool includeQuestionLabel, bool isBulleted)
        {
            CustomerDocParagraphs paragraphs = new CustomerDocParagraphs();
            int index = 0;
            CustomerDocParagraph paragraph = null;

            foreach (Condition condition in conditionGroup.Conditions)
            {
                if (condition is ConditionExpression)
                {
                    paragraph = new CustomerDocParagraph(indentIndex, DocxStyleFactory.ConditionStyleParagraphStyle, false, isBulleted);
                    foreach (CustomerDocRun run in GetConditionExpressionContent(condition as ConditionExpression, includeQuestionLabel, isBulleted))
                        paragraph.Runs.Add(run);
                    paragraphs.Add(paragraph);
                }
                else
                {
                    paragraph = new CustomerDocParagraph(indentIndex, DocxStyleFactory.ConditionStyleParagraphStyle, false, false);
                    if ((condition as ConditionGroup).ConditionConjunction == ConditionConjunction.AND)
                    {
                        paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionBulletsRunStyle, "IF ALL of the following conditions:"));
                        paragraphs.Add(paragraph);
                    }
                    else
                    {
                        paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionBulletsRunStyle, "IF ANY of the following conditions:"));
                        paragraphs.Add(paragraph);
                    }
                    paragraphs.AddRange(GetConditionGroupContent(condition as ConditionGroup, indentIndex, includeQuestionLabel, true));
                }
                index++;
            }

            return paragraphs;
        }
  
        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            ConditionBlock moduleComponent = ModuleComponent as ConditionBlock;
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, DocxStyleFactory.ConditionStyleParagraphStyle, false, false); ;

				if (moduleComponent.Condition != null)	// ModuleSelect has Condition = null
					if (moduleComponent.Condition is ConditionExpression)
					{
						 foreach (CustomerDocRun run in GetConditionExpressionContent(moduleComponent.Condition as ConditionExpression, includeQuestionLabel, false))
							  paragraph.Runs.Add(run);
						 output.Add(paragraph);
					}
					else
					{
						 ConditionGroup conditionGroup = moduleComponent.Condition as ConditionGroup;
                
						 if (conditionGroup.ConditionConjunction == ConditionConjunction.AND)
						 {
							  paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionBulletsRunStyle, "IF ALL of the following conditions:"));
							  output.Add(paragraph);
						 }
						 else
						 {
							  paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionBulletsRunStyle, "IF ANY of the following conditions:"));
							  output.Add(paragraph);
						 }
                
						 output.AddRange(GetConditionGroupContent(conditionGroup, indentIndex, includeQuestionLabel, true));

					}

            foreach (DocumentComponent component in Components)
                output.AddRange(component.GetCustomerDocumentContent(indentIndex + 1, false, language));

            return output;
        }
    }
}
