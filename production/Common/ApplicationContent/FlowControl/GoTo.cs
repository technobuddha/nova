using System;
using System.Runtime.Serialization;

namespace Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.FlowControl
{
    [DataContract(Namespace=@"http://ElizaCorp.com/")]
    [Serializable]
    public class GoTo : ModuleComponent, IModuleComponent
    {
        [DataMember]
        public string DestinationModuleReference
        {
            get;
            set;
        }

        //[DataMember]
        public IModule DestinationModule
        {
            get;
            set;
        }

        public GoTo(IModule destinationModule)
        {
            DestinationModule = destinationModule;
        }
        public GoTo(IModule destinationModule, string destinationModuleReference)
        {
            DestinationModule = destinationModule;
            DestinationModuleReference = destinationModuleReference;
        }
    }
}
