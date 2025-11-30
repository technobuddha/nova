using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility;
//using Eliza.CloudX.InteractionDesigner.PlatformIntegration.ValueResolvers;
//using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions.ValueResolvers;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Generators;
using Eliza.ElizaUsers.Core;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.NovaHtmlPreparation.EmailApplication;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Tests.Utility
{
	public class EmailBodyGeneratorHelpers
	{
		/// <summary>
		/// Loads the data from the given paths and executes HtmlGenerator.GenerateHtmlFor.
		/// Returns the html generated. Caller will evaluate the html to confirm results.
		/// Throws exceptions for when files are invalid.
		/// </summary>
		public static EmailMessage GetEmailMessage(string completeAppFilePath, string emailModuleName, string userDataFilePath)
		{
			bool ok = true;
			User user = null;
			CompleteApplication completeApplication = null;
			EmailApplication application = null;
			List<EmailModule> emailModules = new List<EmailModule>();

			try
			{

				ok = ok && TryGetUser(userDataFilePath, out user);
				ok = ok && TryGetCompleteApplication(completeAppFilePath, out completeApplication);

				if (ok)
				{
					application = completeApplication.Application as EmailApplication;
					completeApplication.Modules.ToList().ForEach(m =>
					{
						if (m.Value is EmailModule) { emailModules.Add(m.Value as EmailModule); }
					});
				}
				else
					Assert.Fail();

				Console.WriteLine("Found email application {0}", application.Name);
				Console.WriteLine("Found {0} email modules", emailModules.Count);

				var em = emailModules.FirstOrDefault((m => m.Name == emailModuleName));
				if (em == null)
					throw new Exception(String.Format("Unknown module name {0}", emailModuleName));

				//DefinitionValueResolver resolver = new DefinitionValueResolver(application, new PlatformIntegrationValueResolver(user));
				Dictionary<string, string> userData = PlatformIntegrationHelpers.UserToDictionary(user);
				Dictionary<string, string> systemData = PlatformIntegrationHelpers.SystemToDictionaryFor(user);
				DefinitionResolver resolver = new DefinitionResolver(application, userData, systemData); 
				string language = PlatformIntegrationHelpers.BestFitLanguageFor(application, em, resolver);

				if (string.IsNullOrEmpty(language))
				{
					string message = string.Format("No suitable language found for application {0} and module {1} and user {2} {3} ({4})",
						application.Name,
						em.Name,
						user.FirstName,
						user.LastName,
						user.MemberNumber);
					throw new Exception(message);
				}
				else
				{
					Console.WriteLine("Subject line is {0}", application.LanguageData[language].SubjectLine.Text);
					Console.WriteLine("From field is {0}", application.LanguageData[language].FromField.Text);

					string source = em.HtmlContent[language];
					return EmailMessageGenerator.GenerateEmailMessageFor(completeApplication, resolver, emailModuleName, language);
				}

			}
			catch(Exception x)
			{
				throw new Exception(String.Format("Failed to load files and generate HTML. Exception: {0}", x.Message), x);
			}
		}

		static bool TryGetUser(string pathToUserXml, out User user)
		{
			bool ok = false;
			user = null;

			try
			{
				// read the xml into memory
				string userXml = File.ReadAllText(pathToUserXml);
				// make a user out of the XML
				user = User.FromXml<User>(userXml);
				ok = true;
			}
			catch
			{
				user = null;
			}

			return ok;
		}

		static bool TryGetCompleteApplication(string pathToApplication, out CompleteApplication completeApplication)
		{
			bool ok = false;
			CompleteApplication ca = null;

			try
			{
				// read the json into memory
				string applicationJson = File.ReadAllText(pathToApplication);
				// marshal the JSON into an application
				ca = BasicSerializer.DeserializeFromJson<CompleteApplication>(applicationJson);
				ok = true;
			}
			catch(Exception x)
			{
				Console.WriteLine("Yikes!  {0}", x.Message);
			}

			completeApplication = (ok) ? ca : null;
			return ok;
		}

	}
}
