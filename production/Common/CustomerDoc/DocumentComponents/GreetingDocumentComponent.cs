using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;
using System.Text;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public abstract class GreetingDocumentComponent : DocumentComponent
    {
        private Dictionary<string, List<ModuleComponent>> ModuleComponents = new Dictionary<string, List<ModuleComponent>>();
        protected Dictionary<string, List<ModuleComponent>> OtherModuleComponents = new Dictionary<string, List<ModuleComponent>>();
        private Dictionary<string, List<DocumentComponent>> MyDocComponents = new Dictionary<string, List<DocumentComponent>>();
        private Dictionary<string, List<DocumentComponent>> OtherComponents = new Dictionary<string, List<DocumentComponent>>();
        private char[] trimChars = { '[', ']' };
        private string ParentModuleName = String.Empty;

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public GreetingDocumentComponent(string componentName, string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, GoTo moduleComponent, DocumentComponent previousComponent) : base(flowComponent, moduleComponent, previousComponent)
        {
            ComponentName = componentName;
            ParentModuleName = parentModuleName;
            IModuleReference moduleReference = (moduleComponent as GoTo).Target;
            if (moduleReference.Module is ComponentModule)
            {
                foreach (KeyValuePair<string, List<ModuleComponent>> kvp in (moduleReference.Module as ComponentModule).Components)
                {
                    if (ModuleComponents.ContainsKey(kvp.Key) == false)
                        ModuleComponents.Add(kvp.Key, kvp.Value);
                    else
                        ModuleComponents[kvp.Key].AddRange(kvp.Value);
                }
            }

            DocumentComponent previous = this;

            foreach (KeyValuePair<string, List<ModuleComponent>> kvp in ModuleComponents)
            {
                ModuleComponent nextModuleComponent = null;
                for (int i = 0; i < kvp.Value.Count; i++)
                {
                    ModuleComponent moduleSubcomponent = kvp.Value[i];
                    if (i < kvp.Value.Count - 1)
                        nextModuleComponent = kvp.Value[i + 1];
                    if (!(moduleSubcomponent is GoTo))
                    {
                        DocumentComponent component = DocumentComponentFactory.Create(ComponentName, iterateSubComponents, flowComponent, moduleSubcomponent, previous);

                        if (MyDocComponents.ContainsKey(kvp.Key) == false)
                            MyDocComponents.Add(kvp.Key, new List<DocumentComponent>());
                        MyDocComponents[kvp.Key].Add(component);
                        previous = component;
                    }
                    else
                        FlowComponentFactory.Create(parentModuleName, iterateSubComponents, moduleSubcomponent, FlowComponent);
                }
            }
            previous = this;

            foreach (KeyValuePair<string, List<ModuleComponent>> kvp in OtherModuleComponents)
            {
                for (int i = 0; i < kvp.Value.Count; i++)
                {
                    DocumentComponent component = DocumentComponentFactory.Create(parentModuleName, iterateSubComponents, flowComponent, kvp.Value[i], previous);

                    if (OtherComponents.ContainsKey(kvp.Key) == false)
                        OtherComponents.Add(kvp.Key, new List<DocumentComponent>());
                    OtherComponents[kvp.Key].Add(component);
                    previous = component;
                }
            }
        }

        private string ComponentName = String.Empty;

        private string GetModuleLanguageSuffix(string language)
        {
            StringBuilder sb = new StringBuilder();
            if (language != string.Empty)
            {
                sb.Append(" (");
                sb.Append(language);
                sb.Append(")");
            }
            return sb.ToString();
        }

        /// <summary>
        /// Returns a list of paragraphs representing customer document content
        /// </summary>
        /// <param name="indentIndex">indent index for this item</param>
        /// <returns></returns>
        public override CustomerDocParagraphs GetCustomerDocumentContent(int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            GoTo gotoComponent = (ModuleComponent as GoTo);

            if (gotoComponent.Target.Module != null)
            {
                CustomerDocParagraph paragraph = null;
                string moduleName = ComponentName;
                paragraph = new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.TargetLabelRunStyle, moduleName), String.Empty, false, true, false, false, 0, 80);
                paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TargetLabelNoSpellCheckRunStyle, GetModuleLanguageSuffix(language), moduleName));
                paragraph.IsHyperlinked = true;
                paragraph.IsBookmarked = true;
                paragraph.ModuleName = moduleName + GetModuleLanguageSuffix(language);
                output.Add(paragraph);

                if (MyDocComponents.ContainsKey(language) == true)
                {
                    foreach (DocumentComponent subComponent in MyDocComponents[language])
                    {
                        CustomerDocParagraphs subComponentOutput = subComponent.GetCustomerDocumentContent(1, includeQuestionLabel, language);
                        output.AddRange(subComponentOutput);
                        if (subComponent is CaseDocumentComponent)
                            break;
                    }
                }

                output.Add(new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, string.Empty), String.Empty));
            }

            return output;
        }
    }
}
