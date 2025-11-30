using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class InboundGreetingFlowComponent : GreetingFlowComponent
    {
        private char[] trimChars = { '[', ']' };

        public InboundGreetingFlowComponent(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base("Inbound Greeting", parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {

        }
    }
}
