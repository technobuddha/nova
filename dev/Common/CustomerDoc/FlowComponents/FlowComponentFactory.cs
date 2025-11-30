using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public static class FlowComponentFactory
    {
        public static FlowComponent Create(string parentModuleName, bool iterateSubComponents,  ModuleComponent moduleComponent, FlowComponent previousFlowComponent)
        {
            FlowComponent flowComponent = null;

            if ((String.Compare(parentModuleName, "Flow", true) == 0) && (moduleComponent is GoTo))
                flowComponent = new GoToFlowComponent(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent);

            else if (moduleComponent is ModuleCase)
                flowComponent = new ModuleCaseFlowComponent(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent);

            else if (moduleComponent is ConditionBlock)
                flowComponent = new ConditionFlowComponent(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent);

            else if ((moduleComponent is ModuleAction) && ((moduleComponent as ModuleAction).ActionType == ModuleActionType.StarTransfer))
                flowComponent = new ModuleActionFlowComponent(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent);

            else
                flowComponent = new FlowComponent(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent);

            return flowComponent;
        }
    }
}
