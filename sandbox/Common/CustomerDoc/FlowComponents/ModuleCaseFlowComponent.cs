using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc.FlowComponents
{
    public class ModuleCaseFlowComponent : FlowComposite
    {
        public WhenFlowComponent WhenComponents = new WhenFlowComponent();
        public OtherwiseFlowComponent OtherwiseComponents = new OtherwiseFlowComponent();
        public ModuleCaseFlowComponent(string parentModuleName, bool iterateSubComponents, ModuleComponent moduleComponent, FlowComponent previousFlowComponent) : base(parentModuleName, iterateSubComponents, moduleComponent, previousFlowComponent)
        {
            ModuleCase moduleCase = moduleComponent as ModuleCase;
	         moduleCase.InitConditions();
            foreach (ModuleComponent component in moduleCase.When)
            {
                WhenComponents.Add(FlowComponentFactory.Create(parentModuleName, iterateSubComponents, component, this));
            }
            if (moduleCase.Otherwise != null)
            {
                foreach (ModuleComponent component in moduleCase.Otherwise)
                {
                    OtherwiseComponents.Add(FlowComponentFactory.Create(parentModuleName, iterateSubComponents, component, this));
                }
            }
        }
        public override Dictionary<FlowComponent, string> BuildReferencedModulesList()
        {
            Dictionary<FlowComponent, string> referencedModules = new Dictionary<FlowComponent, string>();
            for (int i = 0; i < WhenComponents.Children.Count; i++)
            {
                foreach (KeyValuePair<FlowComponent, string> kvp in WhenComponents.Children[i].BuildReferencedModulesList())
                {
                    referencedModules.Add(kvp.Key, kvp.Value);
                }
            }
            for (int i = 0; i < OtherwiseComponents.Children.Count; i++)
            {
                foreach (KeyValuePair<FlowComponent, string> kvp in OtherwiseComponents.Children[i].BuildReferencedModulesList())
                {
                    referencedModules.Add(kvp.Key, kvp.Value);
                }
            }

            return referencedModules;
        }
        
        public override CustomerDocParagraphs GetCustomerDocumentFlowContent(bool outerModule, int indentIndex, bool includeQuestionLabel, string language)
        {
            CustomerDocParagraphs output = new CustomerDocParagraphs();
            foreach (FlowComponent component in WhenComponents.Children)
            {
                CustomerDocParagraphs whenOutput = component.GetCustomerDocumentFlowContent(false, indentIndex, false, language);

                output.AddRange(whenOutput);
            }
            if (OtherwiseComponents.Children.Count > 0)
            {
                output.Add(new CustomerDocParagraph(indentIndex, new CustomerDocRun(DocxStyleFactory.ConditionRunStyle, "Otherwise:"), String.Empty));

                foreach (FlowComponent component in OtherwiseComponents.Children)
                    output.AddRange(component.GetCustomerDocumentFlowContent(false, indentIndex, false, language));
            }
            return output;
        }
        
    }
}
