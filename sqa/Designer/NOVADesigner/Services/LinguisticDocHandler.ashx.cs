using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using System;
using System.Collections.Generic;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    /// <summary>
    /// Summary description for LinguisticDoc
    /// </summary>
    public class LinguisticDoc : IHttpHandler
    {

        public void ProcessRequest(HttpContext context)
        {
            SpeechApplication application = null;

            int applicationId = Convert.ToInt32(context.Request.QueryString["appId"]);
            int versionId = Convert.ToInt32(context.Request.QueryString["versionId"]);
            int versionNumber = 0;
            if (versionId == 0)
                application = ApplicationDataAccess.Load(applicationId, true) as SpeechApplication;
            else
            {
                AppVersion appVersion = AppVersionDataAccess.Load(versionId, false);
                versionNumber = appVersion.VersionNumber;
                application = appVersion.Application.Application as SpeechApplication;
            }

            if (application != null)
            {
                CodeGenerator cg = new CodeGenerator(application);
                cg.GenerateLinguisticOutputFile(context, versionNumber);
            }
            else
                throw new KeyNotFoundException(string.Format("Unable to get application with Version Id = {0} and  Application ID = {1}.", versionId, applicationId));

        }

        public bool IsReusable
        {
            get
            {
                return false;
            }
        }
    }
}