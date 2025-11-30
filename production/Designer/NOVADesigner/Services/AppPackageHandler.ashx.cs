using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using System;
using System.Collections.Generic;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerUI
{
    /// <summary>
    /// Summary description for CustomerDocHandler
    /// </summary>
    public class AppPackageHandler : IHttpHandler
    {
        /// <summary>
        /// process a request to generate a customer document
        /// </summary>
        /// <param name="context"></param>
        public void ProcessRequest(HttpContext context)
        {
            SpeechApplication application = null;
            int applicationId = Convert.ToInt32(context.Request.QueryString["appId"]);
            int versionId = Convert.ToInt32(context.Request.QueryString["versionId"]);
            int versionNumber = 0;
				AppVersion appVersion = null;

            if (versionId == 0)
                application = ApplicationDataAccess.Load(applicationId, true) as SpeechApplication;
            else
            {
                appVersion = AppVersionDataAccess.Load(versionId, false);
                versionNumber = appVersion.VersionNumber;
                application = appVersion.Application.Application as SpeechApplication;
            }

            if (application == null)
                throw new KeyNotFoundException(string.Format("Unable to get application with Version Id = {0} and  Application ID = {1}.", versionId, applicationId));

            List<string> errors = CodeGeneratorValidator.ValidateApplication(application, Convert.ToBoolean(context.Request.QueryString["continueIfMissingPrompts"]), Convert.ToBoolean(context.Request.QueryString["continueIfMissingGrammars"]));
            if (errors.Count == 0)
            {
                try
                {
                    CodeGenerator cg = new CodeGenerator(application, appVersion);
                    cg.GenerateSpeechApplicationFromWeb(context, Convert.ToBoolean(context.Request.QueryString["continueIfMissingPrompts"]), Convert.ToBoolean(context.Request.QueryString["continueIfMissingGrammars"]));
                }
                catch(Exception Ex)
                {
                    context.Response.TrySkipIisCustomErrors = true;
                    context.Response.StatusCode = 415;
                    context.Response.ContentType = "text/plain";
                    context.Response.Write(Ex.Message + "\n");
                    if (Ex.InnerException != null)
                        context.Response.Write(Ex.InnerException.Message + "\n");
                }
            }
            else
            {
                context.Response.TrySkipIisCustomErrors = true;
                context.Response.StatusCode = 415;
                context.Response.ContentType = "text/plain";
                foreach(string error in errors)
                    context.Response.Write(error + "\n");
            }
            context.Response.Flush();
            context.Response.End();

        }

        /// <summary>
        /// IsReusable
        /// </summary>
        public bool IsReusable
        {
            get
            {
                return false;
            }
        }
    }
}
