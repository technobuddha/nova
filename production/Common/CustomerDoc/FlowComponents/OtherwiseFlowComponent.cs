using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class OtherwiseFlowComponent : FlowComposite
    {
        public override FlowComponent GetPreviousFlowComponent()
        {
            return PreviousComponent.PreviousComponent;
        }
    }
}
