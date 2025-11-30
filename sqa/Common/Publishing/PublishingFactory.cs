using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Programs;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.Publishing
{
    /// <summary>
    /// Factory for publishing an application
    /// </summary>
    public static class PublishingFactory
    {
        /// <summary>
        /// Publishes the application specified by the application/version ids
        /// </summary>
        /// <param name="applicationId">id of application to publish</param>
        /// <param name="versionId">id of version to publish</param>
        /// <returns>returns empty string if successful or an error message if unsuccessful</returns>
        public static string Publish(int applicationId, int versionId)
        {
            string retval = String.Empty;
            string applicationName = ApplicationDataAccess.Name(applicationId);

            if (string.IsNullOrWhiteSpace(applicationName))
                retval = string.Format("Application {0} was not found.", applicationName);
            else
            {
                AppVersion appVersion = null;
                if (versionId == 0)
                {
                    appVersion = AppVersionDataAccess.Latest(applicationId);

                    if (appVersion == null)
                        return retval = "This application has not been versioned and cannot be published";
                    appVersion = AppVersionDataAccess.Load(appVersion.ID, false);
                }
                else
                    appVersion = AppVersionDataAccess.Load(versionId, false);

                if (appVersion != null)
                {
                    CompleteApplication app = appVersion.Application;

                    StringBuilder customerProgramApp = new StringBuilder();

                    string programName = ProgramDataAccess.GetProgramName(appVersion.Application.Application.ProgramId);
                    if (programName.Length > 0)
                    {
                        string customerName = ProgramDataAccess.GetCustomerName(appVersion.Application.Application.ProgramId);
                        if (customerName.Length > 0)
                        {
                            try
                            {
                                customerProgramApp.Append(customerName);
                                customerProgramApp.Append("/");
                                customerProgramApp.Append(programName);
                                customerProgramApp.Append("/");
                                customerProgramApp.Append(appVersion.Application.Application.Name);

                                ApplicationPublisher applicationPublisher = null;
                                if (app.Application.ApplicationType == "smsApplication")
                                    applicationPublisher = new ApplicationPublisher(appVersion);

                                else if (app.Application.ApplicationType == "emailApplication")
                                    applicationPublisher = new EmailApplicationPublisher(appVersion, customerProgramApp.ToString());

                                if (applicationPublisher != null)
                                    applicationPublisher.Publish();
                            }
                            catch (Exception Ex)
                            {
                                retval = Ex.Message;
                            }
                        }
                        else
                            retval = string.Format("A customer was not found for program: {0}. Only applications in the implementation library can be published.", programName);
                    }
                    else
                        retval = string.Format("A program was not found for application: {0}. Only applications in the implementation library can be published. This application must be in the best practices library", appVersion.Application.Application.Name);
                }
                else
                    retval = string.Format("The specified version of the application could not be loaded. Version Id = {0}", versionId);
            }
            return retval;
        }
    }
}
