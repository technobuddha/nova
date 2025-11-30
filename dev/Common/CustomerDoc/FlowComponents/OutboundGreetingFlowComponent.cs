using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.DocumentComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class OutboundGreetingFlowComponent : GreetingFlowComponent
    {
        private char[] trimChars = { '[', ']' };

        public OutboundGreetingFlowComponent(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base("Outbound Greeting", parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {
        }
    }
}
