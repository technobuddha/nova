using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;

namespace Eliza.CustomerDoc
{
    public class SpeechAppCustomerDocSource : CustomerDocSource
    {
        public SpeechAppCustomerDocSource(HttpContext httpContext, Application application, ICustomerDocumentFactory customerDocumentFactory, int versionNumber) : base(httpContext, application, customerDocumentFactory, versionNumber)
        {
        }

        protected override void AddModules()
        {
            Dictionary<string, FlowComponent> inboundOutboundReferencedModules = new Dictionary<string, FlowComponent>();
            Dictionary<string, FlowComponent> tempReferencedModules = new Dictionary<string, FlowComponent>();
            foreach (FlowComponent flowComponent in FlowComponents)
            {
                foreach (KeyValuePair<FlowComponent, string> kvp in flowComponent.BuildReferencedModulesList())
                {
                    GoToFlowComponent goTo = kvp.Key as GoToFlowComponent;
                    if (goTo != null)
                    {
                        if ((String.Compare((goTo.GetModuleComponent() as GoTo).Target.Type, "inboundmodule", true) == 0) || (String.Compare((goTo.GetModuleComponent() as GoTo).Target.Type, "outboundmodule", true) == 0))
                        {
                            if (inboundOutboundReferencedModules.ContainsKey(kvp.Value) == false)
                                inboundOutboundReferencedModules.Add(kvp.Value, kvp.Key);
                        }
                        else
                        {
                            if ((tempReferencedModules.ContainsKey(kvp.Value) == false) && (ApplicationModules.ContainsValue(kvp.Value) == true))
                            {
                                tempReferencedModules.Add(kvp.Value, kvp.Key);
                            }
                        }
                    }
                }


            }

            GoTo outboundGoTo = null;
            GoTo inboundGoTo = null;
            foreach (KeyValuePair<string, FlowComponent> inboundOutboundKvp in inboundOutboundReferencedModules)
            {
                GoTo goTo = (inboundOutboundKvp.Value as GoToFlowComponent).GetModuleComponent() as GoTo;
                if (String.Compare(goTo.Target.Type, "outboundmodule", true) == 0)
                    outboundGoTo = goTo;
                else
                    inboundGoTo = goTo;
            }
            if (outboundGoTo != null)
            {
                FlowComponent fc = new OutboundGreetingFlowComponent("outbound", false, outboundGoTo, null);
                ReferencedModules.Add("Outbound Greeting", fc);
            }
            else if (inboundGoTo != null)
            {
                FlowComponent fc = new InboundGreetingFlowComponent("inbound", false, inboundGoTo, null);
                ReferencedModules.Add("Inbound Greeting", fc);
            }

            foreach (KeyValuePair<string, FlowComponent> referencedModuleKvp in tempReferencedModules)
                ReferencedModules.Add(referencedModuleKvp.Key, referencedModuleKvp.Value);

            foreach (KeyValuePair<string, FlowComponent> inboundOutboundKvp in inboundOutboundReferencedModules)
                ReferencedModules.Add(inboundOutboundKvp.Key, inboundOutboundKvp.Value);

        }

        protected override void BuildFlowPageByLanguage(ICustomerDocumentFactory customerDocumentFactory, string language)
        {
            string languageSuffix = String.Format(" ({0})", language);
            string flowModuleStr = "Flow Module";
            char[] trimChars = { '[', ']' };

            CustomerDocumentFactory.AddModuleBookmarkReference(flowModuleStr + languageSuffix);

            foreach (string s in ReferencedModules.Keys)
                CustomerDocumentFactory.AddModuleBookmarkReference(s.Trim(trimChars) + languageSuffix);

            CustomerDocParagraph paragraph = new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.TargetLabelRunStyle, flowModuleStr), String.Empty, false, true, false, false, 0, 80);
            paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TargetLabelNoSpellCheckRunStyle, languageSuffix));
            CustomerDocParagraphs outputParagraphs = new CustomerDocParagraphs();
            outputParagraphs.Add(paragraph);
            customerDocumentFactory.AppendContent(outputParagraphs);

            for (int i = 0; i < FlowComponents.Count; i++)
            {
                outputParagraphs = FlowComponents[i].GetCustomerDocumentFlowContent(true, 0, false, language);
                customerDocumentFactory.AppendContent(outputParagraphs);
            }
            customerDocumentFactory.BreakPage();
        }

        protected override void BuildContentByLanguage(string language)
        {
            foreach (KeyValuePair<string, FlowComponent> kvp in ReferencedModules)
            {
                FlowComponent flowComponent = kvp.Value;
                if (flowComponent != null)
                {
                    CustomerDocParagraphs paragraphs = flowComponent.GetCustomerDocumentContent(0, false, language);
                    CustomerDocumentFactory.AppendContent(paragraphs);
                }
            }
        }
    }
}
