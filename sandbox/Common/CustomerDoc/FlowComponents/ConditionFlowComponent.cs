using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Reflection;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class ConditionFlowComponent : FlowComposite
    {
        public ConditionFlowComponent(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {
            ConditionBlock condition = moduleComponent as ConditionBlock;
            foreach ( ModuleComponent component in condition.ConditionContents)
            {
                Add(FlowComponentFactory.Create(parentModuleName, iterateSubComponents, component, this));
            }
        }

        /// <summary>
        /// Gets content for a ConditionExpression
        /// </summary>
        /// <param name="condition">condition to get content for</param>
        /// <returns></returns>
        private CustomerDocRuns GetConditionExpressionContent(ConditionExpression condition, bool excludeQuestionLabel)
        {
            CustomerDocRuns runs = new CustomerDocRuns();
            string conditionVariable = ConditionDisplayableValue.GetCleanedVariableName(condition.ConditionVariable.ToString());

            if (excludeQuestionLabel == false)
            {
                runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, conditionVariable));
                runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, ": "));
            }
            string conditionOperator = ConditionDisplayableValue.GetEnumDescription(condition.ConditionOperator);
            const string isString = "is";
            if (condition.ConditionOperator.ToString().ToLower() != isString)
            {
                if (condition.ConditionOperator.ToString().ToLower().StartsWith(isString) == true)
                    conditionOperator = condition.ConditionOperator.ToString().Substring(isString.Length);
                runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, conditionOperator));
            }

            int i = 0;
            foreach (string value in condition.ConditionValues)
            {
                if (String.Compare(value, "default", true) != 0)
                {
                    string conditionValue = ConditionDisplayableValue.GetConditionAsString(condition, value);

                    if (i > 0)
                        runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, " OR "));

                    runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, conditionValue));
                    i++;
                }
            }
            if (excludeQuestionLabel == true)
                runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, ": "));
            return runs;
        }

        /// <summary>
        /// Gets content for a ConditionGroup
        /// </summary>
        /// <param name="condition">condition to get content for</param>
        /// <returns></returns>
        private CustomerDocParagraphs GetConditionGroupContent(ConditionGroup conditionGroup, int indentIndex, bool includeQuestionLabel)
        {
            CustomerDocParagraphs paragraphs = new CustomerDocParagraphs();
            int index = 0;
            foreach (Condition condition in conditionGroup.Conditions)
            {
                CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, DocxStyleFactory.ConditionStyleParagraphStyle, false, false);

                if (condition is ConditionExpression)
                {
                    foreach (CustomerDocRun run in GetConditionExpressionContent(condition as ConditionExpression, includeQuestionLabel))
                        paragraph.Runs.Add(run);

                    paragraphs.Add(paragraph);
                }
                else
                {
                    if ((condition as ConditionGroup).ConditionConjunction == ConditionConjunction.AND)
                    {
                        paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, "IF ALL of the following conditions..."));
                        paragraphs.Add(paragraph);

                    }
                    else
                    {
                        paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, "IF ANY of the following conditions..."));
                        paragraphs.Add(paragraph);

                    }
                    paragraphs.AddRange(GetConditionGroupContent(condition as ConditionGroup, indentIndex + 1, includeQuestionLabel));
                }
                index++;
            }

            return paragraphs;
        }
        
        public override CustomerDocParagraphs GetCustomerDocumentFlowContent(bool outerModule, int indentIndex, bool includeQuestionLabel, string language)
        {
            ConditionBlock moduleComponent = ModuleComponent as ConditionBlock;
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, DocxStyleFactory.ConditionStyleParagraphStyle, false, false);

            if (moduleComponent.Condition is ConditionExpression)
            {
                foreach (CustomerDocRun run in GetConditionExpressionContent(moduleComponent.Condition as ConditionExpression, includeQuestionLabel))
                    paragraph.Runs.Add(run);
                output.Add(paragraph);
            }
            else
            {
                ConditionGroup conditionGroup = moduleComponent.Condition as ConditionGroup;

                if (conditionGroup.ConditionConjunction == ConditionConjunction.AND)
                {
                    paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, "IF ALL of the following conditions..."));
                    output.Add(paragraph);
                }
                else
                {
                    paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, "IF ANY of the following conditions..."));
                    output.Add(paragraph);
                }

                output.AddRange(GetConditionGroupContent(conditionGroup, indentIndex + 1, includeQuestionLabel));
            }


            foreach (FlowComponent component in Children)
                output.AddRange(component.GetCustomerDocumentFlowContent(false, indentIndex + 1, false, language));
            return output;
        }
        
        public override FlowComponent GetPreviousFlowComponent()
        {
            if (PreviousComponent is ModuleCaseFlowComponent)
                return PreviousComponent.GetPreviousFlowComponent();
            else
                return PreviousComponent;
        }
        public override FlowComponent GetNextFlowComponent(ConditionBlock condition)
        {
            if (PreviousComponent is ModuleCaseFlowComponent)
                return PreviousComponent.GetNextFlowComponent(condition);
            else
                return NextComponent;
        }
    }
}
