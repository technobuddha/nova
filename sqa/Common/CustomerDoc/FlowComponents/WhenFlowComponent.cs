using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class WhenFlowComponent : FlowComposite
    {
        public override FlowComponent GetPreviousFlowComponent()
        {
            return PreviousComponent.PreviousComponent;
        }
    }
}
