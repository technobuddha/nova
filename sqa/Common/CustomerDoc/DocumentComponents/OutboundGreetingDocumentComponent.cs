using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.CustomerDoc.FlowComponents;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class OutboundGreetingDocumentComponent : GreetingDocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public OutboundGreetingDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, GoTo moduleComponent, DocumentComponent previousComponent) : base("Outbound Greeting", parentModuleName, iterateSubComponents, flowComponent, moduleComponent, previousComponent)
        {
            IModuleReference moduleReference = (moduleComponent as GoTo).Target;

            if (moduleReference.Module is OutboundModule)
            {
                if ((moduleReference.Module as OutboundModule).AnsweringMachine != null)
                {
                    foreach (KeyValuePair<string, List<ModuleComponent>> kvp in (moduleReference.Module as OutboundModule).AnsweringMachine)
                    {
                        if (OtherModuleComponents.ContainsKey(kvp.Key) == false)
                            OtherModuleComponents.Add(kvp.Key, kvp.Value);
                        else
                            OtherModuleComponents[kvp.Key].AddRange(kvp.Value);
                    }
                }
            }
        }
    }
}
