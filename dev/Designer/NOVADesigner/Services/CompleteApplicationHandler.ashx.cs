using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using System;
using System.Collections.Generic;
using System.Text;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    /// <summary>
    /// Creates the JSON representing a CompleteApplication object,
    /// either from an application or one of its versions.
    /// The JSON will be strongly typed (contain $type properties).
    /// </summary>
    public class CompleteApplicationHandler : IHttpHandler
	{

		/// <summary>
		/// process a request to generate a complete app as JSON.
		/// </summary>
		/// <param name="context"></param>
		public void ProcessRequest(HttpContext context)
		{
			int applicationId = Convert.ToInt32(context.Request.QueryString["appId"]);
			int versionId = Convert.ToInt32(context.Request.QueryString["versionId"]);
			int versionNumber = 0;

			CompleteApplication application = null;
			if (versionId == 0)
			{
                if (applicationId != 0)
                    application = new CompleteApplication(ApplicationDataAccess.Load(applicationId, true));
            }
			else
			{
				AppVersion appVersion = AppVersionDataAccess.Load(versionId, false);
				application = appVersion.Application;
				versionNumber = appVersion.VersionNumber;
			}

			if (application == null)
				throw new KeyNotFoundException(string.Format("Unable to get application with Version Id = {0} and  Application ID = {1}.", versionId, applicationId));

			string json = BasicSerializer.SerializeToJson<CompleteApplication>(application, true);

			StringBuilder fileName = new StringBuilder();
			fileName.Append(application.Application.Name);
			if ( versionNumber > 0 )
			{
				fileName.Append("_Ver_");
				fileName.Append(versionNumber.ToString());
			}
			fileName.Append("_");
			fileName.Append(DateTime.Now.ToString("yyyy_MM_dd_HH_mm"));
			fileName.Append(".json");
			context.Response.TrySkipIisCustomErrors = true;
			context.Response.StatusCode = 200;
			context.Response.ContentType = "application/text";
			context.Response.ContentEncoding = System.Text.Encoding.UTF8;
			context.Response.AppendHeader("Content-Disposition", "attachment;filename="+ fileName.ToString());
			context.Response.Write(json);

			context.Response.Flush();
			context.Response.End();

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