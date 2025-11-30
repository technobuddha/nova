using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.CustomerDoc.FlowComponents;
using System.Collections.Generic;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class InboundGreetingDocumentComponent : GreetingDocumentComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public InboundGreetingDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, GoTo moduleComponent, DocumentComponent previousComponent) : base("Inbound Greeting", parentModuleName, iterateSubComponents, flowComponent, moduleComponent, previousComponent)
        {
            IModuleReference moduleReference = (moduleComponent as GoTo).Target;

            if ((moduleReference.Module as InboundModule).EndOfCampaignMessage != null)
            {
                foreach (KeyValuePair<string, List<ModuleComponent>> kvp in (moduleReference.Module as InboundModule).EndOfCampaignMessage)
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
