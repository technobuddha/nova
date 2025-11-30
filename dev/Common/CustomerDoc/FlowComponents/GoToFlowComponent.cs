using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.DocumentComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class GoToFlowComponent : FlowComponent
    {
        private char[] trimChars = { '[', ']' };

        public GoToFlowComponent(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {

        }
        protected string GetModuleLanguageSuffix(string language)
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
        public override Dictionary<FlowComponent, string> BuildReferencedModulesList()
        {
            Dictionary<FlowComponent, string> referencedModules = new Dictionary<FlowComponent, string>();
            string name = (GetModuleComponent() as GoTo).Target.Name;
            referencedModules.Add(this, name);

            return referencedModules;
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
                CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.TargetRunStyle, (ModuleComponent as GoTo).Target.Module.Name.Trim(trimChars)), String.Empty);
                paragraph.IsModuleReference = true;
                paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TargetNoSpellCheckRunStyle, GetModuleLanguageSuffix(language), ""));
                paragraph.IsHyperlinked = true;
                paragraph.IsBookmarked = true;
                output.Add(paragraph);
            }

            return output;
        }

        public string GetModuleName()
        {
            return (GetModuleComponent() as GoTo).Target.Name;
        }

        public FlowComponent GetParentNextFlowComponent(ConditionBlock condition)
        {
            FlowComponent nextComponent = null;
            bool found = false;
            FlowComponent fc = PreviousComponent;
            while ((fc != null) && (found == false))
            {
                nextComponent = fc.GetNextFlowComponent(condition);
                if (nextComponent != null)
                    found = true;
                else
                    fc = fc.PreviousComponent;
            }
            return nextComponent;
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
        public string GetExitModuleDestination(ConditionBlock condition)
        {
            string destination = String.Empty;

            FlowComponent flowComponent = GetNextFlowComponent(condition);
            if ((flowComponent != null) && (flowComponent is GoToFlowComponent))
                destination = (flowComponent as GoToFlowComponent).GetModuleName();

            return destination;
        }
    }
}
