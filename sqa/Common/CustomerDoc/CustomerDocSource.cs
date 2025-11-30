using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Programs;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using Eliza.CustomerDoc.Email;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;
using System.Web;

namespace Eliza.CustomerDoc
{
    public abstract class CustomerDocSource
    {
        private static string ElizaCompanyName = "Eliza Corporation";
        private static string ElizaAddress1 = "75 Sylvan Street";
        private static string ElizaAddress2 = "Danvers, MA 01923";
        private static string Footer1 = "PROPRIETARY AND CONFIDENTIAL TO ELIZA CORPORATION";
        private static string Footer2 = "Copying or distribution by any method is prohibited without prior authorization from Eliza Corporation.";
        private static string Copyright = "© COPYRIGHT " + DateTime.Now.Year.ToString() + " ELIZA CORPORATION";

        protected FlowApplication Application;
        protected ICustomerDocumentFactory CustomerDocumentFactory;
        protected List<FlowComponent> FlowComponents = new List<FlowComponent>();
        protected Dictionary<string, FlowComponent> ReferencedModules = new Dictionary<string, FlowComponent>();
        protected Dictionary<IModuleReference, string> ApplicationModules = new Dictionary<IModuleReference, string>();
        private AppVersion AppVersion = null;
        public int VersionNumber = 0;

        private void SetApplication(HttpRequest httpRequest, int applicationId, int versionId)
        {
            if (versionId > 0)
            {
                AppVersion = AppVersionDataAccess.Load(versionId, false);
                if (AppVersion.Application.Application is FlowApplication)
                {
                    Application = AppVersion.Application.Application as FlowApplication;
                    VersionNumber = AppVersion.VersionNumber;
                }
            }
            else
                Application = (FlowApplication)ApplicationDataAccess.Load(applicationId, true);
        }
        private void SetApplication2(HttpRequest httpRequest, Application application, AppVersion appVersion)
        {
            if ( application != null )
            {
                Application = application as FlowApplication;
                VersionNumber = appVersion.VersionNumber;
            }
        }
       
        public string GetAuthor()
        {
            string author = String.Empty;
            if (Application != null)
                author = Application.LastModifiedUser;
            return author;
        }

        public static CustomerDocSource CreateCustomerDocSource(HttpContext httpContext, int applicationId, int versionId)
        {
            CustomerDocSource customerDocSource = null;
            Application application = null;
            AppVersion appVersion = null;
            if (versionId > 0)
            {
                appVersion = AppVersionDataAccess.Load(versionId, false);
                if (appVersion.Application.Application is FlowApplication)
                    application = appVersion.Application.Application as FlowApplication;
            }
            else
                application = (FlowApplication)ApplicationDataAccess.Load(applicationId, true);

            if ( (application.ApplicationType.ToLower()== "speechapplication") || (application.ApplicationType.ToLower() == "smsapplication")) 
                customerDocSource = new SpeechAppCustomerDocSource(httpContext, application, new DocxCustomerDocumentFactory(), (appVersion == null) ? 0 : appVersion.VersionNumber);
        
            else if (application.ApplicationType.ToLower() == "emailapplication")
                customerDocSource = new EmailAppCustomerDocSource(httpContext, application, new HtmlCustomerDocumentFactory(), (appVersion == null) ? 0 : appVersion.VersionNumber);
    
            return customerDocSource;
        }

        protected virtual void AddModules()
        {
        }

        public CustomerDocSource(HttpContext httpContext, Application application, ICustomerDocumentFactory customerDocumentFactory, int versionNumber)
        {
            CustomerDocumentFactory = customerDocumentFactory;
            Application = application as FlowApplication;
            VersionNumber = versionNumber;

            if ((Application != null) && (Application.Flow.Module != null) && (Application.Flow.Module.Components != null))
            {
                SetApplicationInfo();
                foreach (IModuleReference mr in Application.AllModules)
                {
                    if (ApplicationModules.ContainsKey(mr) == false)
                        ApplicationModules.Add(mr, mr.Name);
                }

                BuildGraph(Application.Flow.Module);
                AddModules();

                for (int i = 0; i < Application.Languages.Count; i++)
                {
                    BuildFlowPageByLanguage(CustomerDocumentFactory, Application.Languages[i]);
                    BuildContentByLanguage(Application.Languages[i]);
                    if (i < (Application.Languages.Count - 1))
                        CustomerDocumentFactory.BreakPage();
                }
            }
        }

        private void SetApplicationInfo()
        {
            Dictionary<string, string> applicationInfo = new Dictionary<string, string>();
            applicationInfo.Add("ElizaCompanyName", ElizaCompanyName);
            applicationInfo.Add("ElizaAddress1", ElizaAddress1);
            applicationInfo.Add("ElizaAddress2", ElizaAddress2);
            applicationInfo.Add("CustomerName", ProgramDataAccess.GetCustomerName(Application.ProgramId));
            applicationInfo.Add("OutreachDescription", (Application.Description == null) ? "" : Application.Description);
            applicationInfo.Add("OutreachName", (Application.Name == null) ? "" : Application.Name);
            if ((AppVersion != null) && (AppVersion.VersionNumber > 0))
            {
                applicationInfo.Add("VersionNumber", AppVersion.VersionNumber.ToString());
                applicationInfo.Add("DateTimeVersionCreated", AppVersion.Created.ToLocalTime().ToString());
            }
            applicationInfo.Add("DateTimeCreated", DateTime.Now.ToLocalTime().ToString());
            applicationInfo.Add("Footer1", Footer1);
            applicationInfo.Add("Footer2", Footer2);
            applicationInfo.Add("Copyright", Copyright);
            CustomerDocumentFactory.SetApplicationInfo(applicationInfo);
        }

        private void BuildGraph(FlowModule flowModule)
        {
            FlowComponent previousComponent = null;
            for (int i = 0; i < flowModule.Components.Count; i++)
            {
                FlowComponent flowComponent = null;
                if (((flowModule.Components[i] is GoTo) == false) || ((flowModule.Components[i] is GoTo) && (ApplicationModules.ContainsValue((flowModule.Components[i] as GoTo).Target.Name))))
                    flowComponent = FlowComponentFactory.Create("Flow", true, flowModule.Components[i], null);
                if (flowComponent != null)
                {
                    if (previousComponent != null)
                        previousComponent.SetNextFlowComponent(flowComponent);
                    FlowComponents.Add(flowComponent);
                    previousComponent = flowComponent;
                }
            }
        }

        protected virtual void BuildContentByLanguage(string language)
        {
        }

        protected virtual void BuildFlowPageByLanguage(ICustomerDocumentFactory customerDocumentFactory, string language)
        {
            /*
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
            */
        }


        public void Output(HttpContext httpContext)
        {
            CustomerDocumentFactory.Output(httpContext, VersionNumber);
        }
        public void CompareAndMerge(HttpContext httpContext, CustomerDocSource newerCustomerdocSource)
        {
            CustomerDocumentFactory.CompareAndMerge(httpContext, VersionNumber, newerCustomerdocSource);
        }
        public byte[] GetCustomerDocument()
        {
            return CustomerDocumentFactory.GetCustomerDocument();
        }
    }
}
