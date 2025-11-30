using Eliza.CustomerDoc;
using Eliza.CustomerDoc.FlowComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;

namespace Eliza.Nova.Common.CustomerDoc.FlowComponents
{
    public class ModuleActionFlowComponent : FlowComponent
    {
        public ModuleActionFlowComponent(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {
        }

        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentFlowContent(bool outerModule, int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            ModuleAction action = ModuleComponent as ModuleAction;

            string actionName = "Star Transfer ";
            string targetName = String.Empty;
            if (action.Target != null)
            {
                actionName += "Enable ";
                targetName = action.Target.Name;
            }
            else
                actionName += "Off";
            CustomerDocParagraph actionParagraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.CommandBold, actionName), String.Empty);
            actionParagraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, targetName));
            output.Add(actionParagraph);

            return output;
        }

    }
}
