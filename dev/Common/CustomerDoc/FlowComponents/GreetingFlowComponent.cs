using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;

namespace Eliza.CustomerDoc.FlowComponents
{
    public abstract class GreetingFlowComponent : GoToFlowComponent
    {
        private char[] trimChars = { '[', ']' };
        private string TargetString = String.Empty;

        public GreetingFlowComponent(string targetString, string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {
            TargetString = targetString;
        }

        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentFlowContent(bool outerModule, int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            GoTo gotoComponent = (ModuleComponent as GoTo);

            if (gotoComponent.Target.Module != null)
            {
                CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.TargetRunStyle, TargetString), String.Empty);
                paragraph.IsModuleReference = true;
                paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TargetNoSpellCheckRunStyle, GetModuleLanguageSuffix(language), ""));
                paragraph.IsHyperlinked = true;
                paragraph.IsBookmarked = true;
                output.Add(paragraph);
            }

            return output;
        }

        public override FlowComponent GetNextFlowComponent(ConditionBlock condition)
        {
            FlowComponent nextComponent = null;

            if (NextComponent != null)
            {
                if (NextComponent is GoToFlowComponent)
                    nextComponent = NextComponent;
                else if ((NextComponent is ConditionFlowComponent) && ((NextComponent as ConditionFlowComponent).Children[0] is GoToFlowComponent) && (condition != null))
                {
                    Condition nextCondition = (NextComponent.GetModuleComponent() as ConditionBlock).Condition;
                    if ((condition.Condition is ConditionExpression) && (nextCondition is ConditionExpression))
                    {
                        ConditionExpression c1 = condition.Condition as ConditionExpression;
                        ConditionExpression c2 = nextCondition as ConditionExpression;

                        if ((c1.ConditionOperator == c2.ConditionOperator) && (c1.ConditionVariable == c2.ConditionVariable) && (c1.ConditionValues[0] == c2.ConditionValues[0]) && (c1.ConditionVariable.StartsWith("User ") == false))
                            nextComponent = (NextComponent as ConditionFlowComponent).Children[0] as GoToFlowComponent;
                        else
                            nextComponent = NextComponent.NextComponent;
                    }
                }
            }
            else
                nextComponent = GetParentNextFlowComponent(condition);

            return nextComponent;
        }
    }
}
