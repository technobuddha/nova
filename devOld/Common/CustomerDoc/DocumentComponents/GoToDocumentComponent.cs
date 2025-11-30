using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;
using System.Text;

namespace Eliza.CustomerDoc.DocumentComponents
{
    public class GoToDocumentComponent : DocumentComponent
    {
        private Dictionary<string, List<ModuleComponent>> ModuleComponents = new Dictionary<string, List<ModuleComponent>>();
        private Dictionary<string, List<ModuleComponent>> OtherModuleComponents = new Dictionary<string, List<ModuleComponent>>();
        private Dictionary<string, List<DocumentComponent>> MyDocComponents = new Dictionary<string, List<DocumentComponent>>();
        private Dictionary<string, List<DocumentComponent>> OtherComponents = new Dictionary<string, List<DocumentComponent>>();
        private char[] trimChars = { '[', ']' };
        private string OtherModuleName = String.Empty;
        private bool IterateSubComponents = true;
        private string ParentModuleName = String.Empty;
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public GoToDocumentComponent(string parentModuleName, bool iterateSubComponents, FlowComponent flowComponent, GoTo moduleComponent, DocumentComponent previousComponent ) : base(flowComponent, moduleComponent, previousComponent)
        {
            ParentModuleName = parentModuleName;
            IterateSubComponents = iterateSubComponents;
            IModuleReference moduleReference = (moduleComponent as GoTo).Target;

            if ((moduleReference == null) || (moduleReference.Module == null))
                return;
            
            try
            {
                if (moduleComponent.Target.Module == null)
                    return;
            }
            catch(Exception)
            {
                return;
            }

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

            if (moduleReference.Module is OutboundModule)
            {
                if ((moduleReference.Module as OutboundModule).AnsweringMachine != null )
                {
                    OtherModuleName = "AnsweringMachine";
                    foreach (KeyValuePair<string, List<ModuleComponent>> kvp in (moduleReference.Module as OutboundModule).AnsweringMachine)
                    {
                        if (OtherModuleComponents.ContainsKey(kvp.Key) == false )
                            OtherModuleComponents.Add(kvp.Key, kvp.Value);
                        else
                            OtherModuleComponents[kvp.Key].AddRange(kvp.Value);
                    }
                }
            }
            else if (moduleReference.Module is InboundModule)
            {
                OtherModuleName = "End Of Campaign Message";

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

            DocumentComponent previous = this;
            
            if (iterateSubComponents)
            {
                foreach (KeyValuePair<string, List<ModuleComponent>> kvp in ModuleComponents)
                {
                    ModuleComponent nextModuleComponent = null;
                    for (int i = 0; i < kvp.Value.Count; i++)
                    {
                        ModuleComponent moduleSubcomponent = kvp.Value[i];

                        if (i < kvp.Value.Count - 1)
                            nextModuleComponent = kvp.Value[i + 1];
                        DocumentComponent component = null;
                        if (!(moduleSubcomponent is GoTo))
                            component = DocumentComponentFactory.Create(moduleReference.Name, iterateSubComponents, flowComponent, moduleSubcomponent, previous);
                        else if (moduleSubcomponent is GoTo)
                            component = new GoToDocumentComponent(moduleReference.Name, false, flowComponent, moduleSubcomponent as GoTo, previousComponent);

                        if (component != null)
                        {
                            if (MyDocComponents.ContainsKey(kvp.Key) == false)
                                MyDocComponents.Add(kvp.Key, new List<DocumentComponent>());
                            MyDocComponents[kvp.Key].Add(component);
                            previous = component;
                        }
                    }
                }
            }
            
            previous = this;

            foreach (KeyValuePair<string, List<ModuleComponent>> kvp in OtherModuleComponents)
            {
                for (int i = 0; i < kvp.Value.Count; i++)
                {
                    DocumentComponent component = DocumentComponentFactory.Create(moduleReference.Name, iterateSubComponents, flowComponent, kvp.Value[i], previous);

                    if (OtherComponents.ContainsKey(kvp.Key) == false)
                        OtherComponents.Add(kvp.Key, new List<DocumentComponent>());
                    OtherComponents[kvp.Key].Add(component);
                    previous = component;
                }
            }
        }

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
            string moduleName = gotoComponent.Target.Module.Name.Trim(trimChars);

            if (this.ParentModuleName == "Flow")
            {
                if (gotoComponent.Target.Module != null)
                {
                    CustomerDocParagraph paragraph = new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.TargetLabelRunStyle, moduleName), String.Empty, false, true, false, false, 0, 80);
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
                        }
                    }

                    if (OtherComponents.Count > 0)
                    {
                        output.Add(new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, string.Empty), String.Empty));
                        paragraph = new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.TargetLabelRunStyle, OtherModuleName.Trim(trimChars)), String.Empty, false, true, false, false, 0, 80);
                        paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TargetLabelNoSpellCheckRunStyle, GetModuleLanguageSuffix(language)));
                        paragraph.IsHyperlinked = false;
                        paragraph.IsBookmarked = false;
                        output.Add(paragraph);

                        if (OtherComponents.ContainsKey(language) == true)
                        {
                            foreach (DocumentComponent subComponent in OtherComponents[language])
                            {
                                CustomerDocParagraphs subComponentOutput = subComponent.GetCustomerDocumentContent(1, includeQuestionLabel, language);
                                output.AddRange(subComponentOutput);
                            }
                        }

                    }
                    output.Add(new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, string.Empty), String.Empty));
            
                }
            }
            else
            {
                CustomerDocParagraph paragraph = new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.GoToNoSpellCheckRunStyle, "Go to: ", moduleName + GetModuleLanguageSuffix(language), false), String.Empty, false, false, false);
                paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.ExitModuleRunStyle, moduleName + GetModuleLanguageSuffix(language), moduleName + GetModuleLanguageSuffix(language), true));
                output.Add(paragraph);
            }
            return output;
        }
    }
}
