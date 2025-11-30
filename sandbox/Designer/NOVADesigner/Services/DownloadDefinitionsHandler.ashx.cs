using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Web;
using Eliza.Nova.Common.NovaHtmlPreparation;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    /// <summary>
    /// Summary description for DownloadDefinitionsHandler
    /// </summary>
    public class DownloadDefinitionsHandler : IHttpHandler
	{
		private const string ContentType = "application/octet-stream";
		private const string ContentDisposition = "Content-Disposition";
		private const string Filename = "attachment;filename=";

		/// <summary>
		/// Generate a Csv file and return it to browser
		/// </summary>
		/// <param name="context">http context</param>
		public void ProcessRequest(HttpContext context)
		{
			int applicationId = Convert.ToInt32(context.Request.QueryString["appId"]);
			int versionId = Convert.ToInt32(context.Request.QueryString["versionId"]);
			Application speechApp = null;
			AppVersion appVersion = null;

			if (versionId == 0)
				speechApp = ApplicationDataAccess.Load(applicationId, true);
			else
			{
				appVersion = AppVersionDataAccess.Load(versionId, false);
				speechApp = appVersion.Application.Application;
			}

			if (speechApp == null)
				throw new KeyNotFoundException(string.Format("Unable to get application with Version Id = {0} and  Application ID = {1}.", versionId, applicationId));

			IEnumerable<string> definitions = GetUserDefinitions(speechApp);
			IEnumerator<string> enumerator = definitions.GetEnumerator();

			if (enumerator.MoveNext()) // has at least one
			{
				using (MemoryStream mem = new MemoryStream())
				{
					string filename = BuildCsvFilename(speechApp.Name, (appVersion == null) ? String.Empty : appVersion.VersionNumber.ToString());

					StringBuilder userDefinitionsData = BuildCsvFileContents(speechApp, definitions);

					byte[] bytes = System.Text.Encoding.UTF8.GetBytes(userDefinitionsData.ToString());

					context.Response.ContentType = ContentType;
					context.Response.AppendHeader(ContentDisposition, filename);
					context.Response.OutputStream.Write(bytes, 0, bytes.Length);
					context.Response.Flush();
					context.Response.End();
				}
			}
			else
			{
				context.Response.ContentType = "text/html";
				byte[] bytes = System.Text.Encoding.UTF8.GetBytes("<html><title>Data Requirements</title><style type='text/css'>div { text-align:center;font-family:tahoma;margin:10px; } body{padding-top:200px;}</style><body><div>No user definitions were used in this application.</div><div>Please close this tab to return to Nova.</div></body></html>");
				context.Response.OutputStream.Write(bytes, 0, bytes.Length);
				context.Response.Flush();
				context.Response.End();
			}
		}
		private IEnumerable<string> GetUserDefinitions(Application app)
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(app, false,
				(def, source) =>
				{
                    if (def is RetrievableDefinition)
                    {
                        RetrievableDefinition rDef = def as RetrievableDefinition;
                        return (rDef.RetrieveFrom == RetrieveFrom.User);
                    }
                    else if (def is Schedule)
                    {
                        Schedule schedule = def as Schedule;
                        if ((String.IsNullOrEmpty(schedule.GMTSourceDefinition) == false) && (app.Definitions.ContainsKey(schedule.GMTSourceDefinition)) && (app.Definitions[schedule.GMTSourceDefinition] is RetrievableDefinition))
                        {
                            RetrievableDefinition rDef = app.Definitions[schedule.GMTSourceDefinition] as RetrievableDefinition;
                            return (rDef.RetrieveFrom == RetrieveFrom.User);
                        }
                    }
                    return false;
				});

			app.ScanDefinitions(foundNames);
			foreach (IModuleReference mr in app.AllModules)
			{
				mr.Module.ScanDefinitions(foundNames);
				if (mr.Module is EmailModule)
					HtmlExplorersFactory.Default.ScanDefinitions((EmailModule)mr.Module, foundNames);
			}
			return foundNames;

		}
		/// <summary>
		/// Builds the filename for the Csv file.
		/// </summary>
		/// <param name="appName">name of application</param>
		/// <param name="appVersion">application version object, may be null</param>
		/// <returns>filename</returns>
		private string BuildCsvFilename(string appName, string appVersion)
		{
			StringBuilder filename = new StringBuilder();
			filename.Append(Filename);
			filename.Append(appName);
			filename.Append("_");
			filename.Append("DataRequirements");
			filename.Append("_");
			filename.Append(appVersion);
			filename.Append("_");
			filename.Append(DateTime.Now.ToString("yyyyMMddhhmmss"));
			filename.Append(".csv");
			return filename.ToString();
		}
		/// <summary>
		/// Builds the contents of the csv file
		/// </summary>
		/// <param name="speechApp">application object</param>
		/// <param name="definitions">user definitions</param>
		/// <returns>stringbuilder with contents</returns>
		private StringBuilder BuildCsvFileContents(Application speechApp, IEnumerable<string> definitions)
		{
			StringBuilder userDefinitionsData = new StringBuilder();
			userDefinitionsData.Append("\"Name\",\"Type\",\"DefinitionValues\",\"Spoken As\"");
			userDefinitionsData.AppendLine();

			List<string> sortedDefinitions = new List<string>(definitions);
			sortedDefinitions.Sort(StringComparer.InvariantCultureIgnoreCase);

			foreach (string name in sortedDefinitions)
			{
				Definition definition = speechApp.Definitions[name.ToLower()];
				string defType = definition.GetType().Name;
				string values = "";
				string spokenAs = "";

				if (definition is Variable)
				{
					Variable variable = definition as Variable;
					values = String.Empty;
					bool firstTime = true;
					foreach (string v in variable.ValueOptions)
					{
						if (firstTime == false)
							values += "|";
						else
							firstTime = false;

						values += v;
					}
				}
				else if (definition is Parameter)
				{
					defType = "Dynamic Variable";
					spokenAs = ((Parameter)definition).SpokenAs.ToString();
				}
				userDefinitionsData.Append(String.Format("\"{0}\",\"{1}\",\"{2}\",\"{3}\"", name, defType, values, spokenAs));
				userDefinitionsData.AppendLine();

			}

			return userDefinitionsData;
		}


		/// <summary>
		/// is reusable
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