using Eliza.CloudX.Auth.AccessProvider;
using Eliza.CloudX.CustomersProgramsAndApplications.CpaClientLib;
using Eliza.CloudX.CustomersProgramsAndApplications.CpaEditorClientLib;
using Eliza.CloudX.CustomersProgramsAndApplications.CpaObjectsLib;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using System;

namespace Eliza.Nova.Common.Publishing
{
    /// <summary>
    /// Application Publisher class. This class is responsible for default publishing functionality.
    /// By default, publishing means to update the application object in the cloud coordinator by setting the 'NovaApplication' key/value
    /// pair with a JSON serialized AppVersion object.
    /// </summary>
    public class ApplicationPublisher
    {
        private static string NovaApplicationStr = "NovaApplication";
        protected string ApplicationName = String.Empty;
        protected AppVersion AppVersion = null;
        protected string Username = String.Empty;

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="appVersion">AppVersion object to store in application object</param>
        public ApplicationPublisher(AppVersion appVersion)
        {
            AppVersion = appVersion;
            ApplicationName = AppVersion.Application.Application.Name;
            Username = AccessProviderManager.Provider.GetDomainName(AccessProviderManager.Provider.ActiveMembershipProviderKey());
        }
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

        /// <summary>
        /// Default publish functionality is to update the application in the cloud coordinator with the AppVersion object
        /// </summary>
        public virtual void Publish()
        {
            // Update cloud coordinator
            UpdateNovaApplicationValue(Username, ApplicationName, BasicSerializer.SerializeToJson<AppVersion>(AppVersion));
        }
    }
}
