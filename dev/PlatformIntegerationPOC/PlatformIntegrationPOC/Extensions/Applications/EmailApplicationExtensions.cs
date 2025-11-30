using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Applications;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Conditions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility;
//using Eliza.CloudX.ElizaUsers.ElizaUsersLib.Core;
using Eliza.ElizaUsers.Core;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions.ValueResolvers;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Extensions
{
	/// <summary>
	/// EmailApplicationExtensions
	/// Extension functions for the Nova EmailApplication class
	/// </summary>	
	public static class EmailApplicationExtensions
	{
		/// <summary>
		/// ValidLanguagesFor
		/// Returns a list of all language names that are valid for the email application and user
		/// A language is considered valid if the LanguageData rule that it identifies evaluates
		/// to TRUE for the email application and user, AND if there is HTML content for the language
		/// in the email module.
		/// </summary>
		/// <param name="application">The email application which defines the available languages</param>
		/// <param name="user">A user that provides a context for evaluating the language data rules</param>
		/// <returns>A list (potentially empty) of all language names whose language data rules evaluate to TRUE</returns>
		public static List<string> ValidLanguagesFor(this EmailApplication emailApplication, IDefinitionValueResolver resolver)
		{
			List<string> languages = new List<string>();

			try
			{
				emailApplication.LanguageData.ToList().ForEach(ld =>
				{
					if (ld.Value.Rules.Evaluate(resolver))
					{
						languages.Add(ld.Key);
					}
				});
			}
			catch
			{
				throw;
			}

			return languages;
		}

		/// <summary>
		/// FromAddressFor
		/// Retrieves the From Address for an email message, for a given language name
		/// The language name should be one of the names retrieved by a call to LanguagesFor
		/// </summary>
		/// <param name="emailApplication">The email application whose language data is the source of the from address</param>
		/// <param name="language">The language for which we want the from address</param>
		/// <returns>The from address for the email application and language name if one is found, else an empty string</returns>
		public static string FromAddressFor(this EmailApplication emailApplication, string language)
		{
			string fromAddress = string.Empty;

			try
			{
				if (emailApplication.LanguageData.ContainsKey(language))
				{
					fromAddress = emailApplication.LanguageData[language].FromField.Text;
				}
			}
			catch
			{
				throw;
			}

			return fromAddress;
		}

		/// <summary>
		/// SubjectLineFor
		/// Retrieves the subject line for an email message, for a given language name
		/// The language name should be one of the names retrieved by a call to LanguagesFor
		/// </summary>
		/// <param name="emailApplication">The email application whose language data is the source of the subject line</param>
		/// <param name="language">The language for which we want the subject line</param>
		/// <returns>The subject line for the email application and language name if one is found, else an empty string</returns>
		public static string SubjectLineFor(this EmailApplication emailApplication, string language)
		{
			string subjectLine = string.Empty;

			try
			{
				if (emailApplication.LanguageData.ContainsKey(language))
				{
					subjectLine = emailApplication.LanguageData[language].SubjectLine.Text;
				}
			}
			catch
			{
				throw;
			}

			return subjectLine;
		}
	}
}
