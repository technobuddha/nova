using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class FlowComposite : FlowComponent
    {        
        public List<FlowComponent> Children = new List<FlowComponent>();

        public FlowComposite() 
        {

        }
        public FlowComposite(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {

        }

        public override Dictionary<FlowComponent, string> BuildReferencedModulesList()
        {
            Dictionary<FlowComponent, string> referencedModules = new Dictionary<FlowComponent, string>();
            for (int i = 0; i < Children.Count; i++)
            {
                foreach ( KeyValuePair<FlowComponent, string> kvp in Children[i].BuildReferencedModulesList())
                    referencedModules.Add(kvp.Key, kvp.Value);
            }
            return referencedModules;
        }

        public virtual void Add(FlowComponent flowComponent)
        {
            flowComponent.SetParentFlowComponent(this);

            if (Children.Count > 0 )
                Children[Children.Count - 1].SetNextFlowComponent(flowComponent);

            Children.Add(flowComponent);
        }
    }
}
