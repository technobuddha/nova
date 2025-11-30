using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Xml;
using System.Runtime.Serialization;
using System.IO;
using System.Reflection;

using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.DataDefinitions.Variables;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.DataDefinitions.Alternations;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Content.Audio;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.DataDefinitions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.FlowControl;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.SpeechApplication;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.SmsApplication;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.FrameworkExtenstions;



namespace Eliza.CloudX.InteractionDesignerCommon.ApplicationContent
{
    [DataContract(Namespace=@"http://ElizaCorp.com/")]
    [KnownType("DerivedTypes")]
    [Serializable]
    public abstract class Application : IApplication
    {
        [DataMember]
        public string ApplicationName
        { 
            get; 
            set;
        }

        [DataMember]
        public string ApplicationDescription
        {
            get;
            set;
        }

        [DataMember]
        public ApplicationPopulationType PopulationType
        {
            get;
            set;
        }


        [DataMember]
        public FlowModule FlowModue
        {
            get;
            set;
        }

        [DataMember]
        List<KeyValuePair<string, ModuleVersion>> VersionManifestList
        {
            get 
            {
                if (VersionManifest == null) return null;
                return VersionManifest.ToList();
            }
            set
            {
                if (value == null) return;
                VersionManifest = new Dictionary<string, ModuleVersion>();
                foreach(KeyValuePair<string, ModuleVersion> kvp in value)
                {
                    VersionManifest.Add(kvp.Key, kvp.Value);
                }
            }
        }
        public Dictionary<string, ModuleVersion> VersionManifest
        {
            get;
            set;
        }


        public Dictionary<string, IModule> ApplicationModules
        {
            get
            {
                if (FlowModue == null) return null;
                return this.FlowModue.GetAllModules();
            }
            set
            {
                if (FlowModue == null) throw new InvalidOperationException("FlowModue is not initialized.");
                FlowModue.LoadAllModulesFromReferences(value);
            }
        }

        public List<string> ApplicationModuleReferences
        {
            get
            {
                return FlowModue.GetAllModuleReferences();
            }
        }

        [DataMember]
        public VariableCollection ApplicationVariableDefinitions
        {
            get;
            set;
        }

        [DataMember]
        public AlternationCollection ApplicationAlternationDefinitions
        {
            get;
            set;
        }
        
        [DataMember]
        List<KeyValuePair<string, string>> ApplicationTagsList
        {
            get
            {
                if (ApplicationTags == null) return null;
                return ApplicationTags.ToList();
            }
            set
            {
                if (value == null) return;
                ApplicationTags = new Dictionary<string, string>();
                foreach (KeyValuePair<string, string> kvp in value)
                {
                    ApplicationTags.Add(kvp.Key, kvp.Value);
                }
            }
        }
        public Dictionary<String, String> ApplicationTags
        {
            get;
            set;
        }

        public Application(string applicationName, ApplicationPopulationType populationType, FlowModule flowModue, Dictionary<string, IModule> modules, VariableCollection appVarDefs, Dictionary<string, ModuleVersion> versionManifest)
        {
            ApplicationName = applicationName;
            PopulationType = populationType;
            FlowModue = flowModue;
            ApplicationModules = modules;
            ApplicationVariableDefinitions = appVarDefs;
            VersionManifest = versionManifest;
        }

        private static Type[] DerivedTypes()
        {
            return typeof(Application).GetDerivedTypes(Assembly.GetExecutingAssembly()).ToArray();
        }
    }
}
