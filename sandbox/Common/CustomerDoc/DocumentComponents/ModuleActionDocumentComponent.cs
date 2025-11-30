using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;

namespace Eliza.CustomerDoc.DocumentComponents
{
    /// <summary>
    /// DocumentComponent for a module action
    /// </summary>
    public class ModuleActionDocumentComponent : DocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        /// <param name="previousComponent">previous component</param>
        /// <param name="nextComponent">next component</param>
        public ModuleActionDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, ModuleAction moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
        }

        protected ConditionBlock GetMyInheritedCondition()
        {
            ConditionBlock condition = null;
            DocumentComponent f = GetPreviousComponent();
            bool found = false;
            while ((f != null) && (!found))
            {
                if (f.GetModuleComponent() is ConditionBlock)
                {
                    condition = f.GetModuleComponent() as ConditionBlock;
                    found = true;
                }
                else
                    f = f.GetPreviousComponent();

            }
            return condition;
        }

        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <param name="includeQuestionLabel">unused</param>
        /// <param name="language">language of content</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            ModuleAction action = ModuleComponent as ModuleAction;
            switch (action.ActionType)
            {
                case ModuleActionType.EndCall:

                    output.Add(new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.EndCallModuleRunStyle, "End Call"), String.Empty));
                    break;

                case ModuleActionType.ExitModule:

                    if ((PreviousModuleComponent is GoToDocumentComponent) == false)
                    {
                        char[] trimChars = { '[', ']' };
                        string languageSuffix = " (" + language + ")";
                        CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.ExitModuleRunStyle, "Exit Module", (FlowComponent.GetModuleComponent() as GoTo).Target.Name.Trim(trimChars) + languageSuffix, true), String.Empty, false, false, false);

                        GoToFlowComponent goToFlowComponent = FlowComponent as GoToFlowComponent;
                        if ((goToFlowComponent != null)) 
                        {
                            ConditionBlock condition = GetMyInheritedCondition();
                            string dest = goToFlowComponent.GetExitModuleDestination(condition);
                            if ((dest != String.Empty) && !(this.NextModuleComponent is GoToNoteDocumentComponent))
                            {
                                paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ExitModuleRunStyle, " | "));
                                string moduleName = dest + languageSuffix;
                                paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ExitModuleRunStyle, moduleName, moduleName, true));
                            }
                        }
                        output.Add(paragraph);
                    }
                    break;

                case ModuleActionType.ExitLoop:

                    output.Add(new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.CommandBold, "Exit Loop"), String.Empty));
                    break;

                case ModuleActionType.StarTransfer:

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
                    break;
            }
            return output;
        }
    }
}
