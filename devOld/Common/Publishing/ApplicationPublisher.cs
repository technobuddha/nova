using Eliza.CloudX.CustomersProgramsAndApplications.CpaClientLib;
using Eliza.CloudX.CustomersProgramsAndApplications.CpaEditorClientLib;
using Eliza.CloudX.CustomersProgramsAndApplications.CpaObjectsLib;

namespace Eliza.Nova.Common.Publishing
{
    public abstract class ApplicationPublisher
    {
        private static string NovaApplicationStr = "NovaApplication";
        /// <summary>
        /// Update Cloud coordinator with email application json
        /// </summary>
        /// <param name="username">domainname of user</param>
        /// <param name="applicationName"name of application></param>
        /// <param name="applicationJson">application's json</param>
        protected void UpdateNovaApplicationValue(string username, string applicationName, string applicationJson)
        {
            IApplication application = ApplicationFactory.TheFactory.GetCurrentInstance(applicationName);
            application.Refresh();
            EditableApplication editableApplication = new EditableApplication(application, EditableApplicationFactory.TheFactory);
            editableApplication.NamedValues.SetValue<string>(NovaApplicationStr, applicationJson);
            editableApplication.Save(username, NovaApplicationStr, false);
        }

        public void Publish()
        {

        }
    }
}
