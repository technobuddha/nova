using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Xml;
using System.Xml.Linq;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Extensions;
//using Eliza.CloudX.ElizaUsers.ElizaUsersLib.Core;
using Eliza.ElizaUsers.Core;
//using Eliza.Nova.Common.ApplicationContent.Objects.Definitions.ValueResolvers;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility
{
	/// <summary>
	/// PlatformIntegrationHelpers
	/// Helper and utility functions to support the integration of NOVA with Metras
	/// </summary>
	public static class PlatformIntegrationHelpers
	{
		//public static string BestFitLanguageFor(EmailApplication application, EmailModule module, IDefinitionValueResolver<string> resolver)
		public static string BestFitLanguageFor(EmailApplication application, EmailModule module, DefinitionResolver resolver)
		{
			string language = string.Empty;

			try
			{
				// find all languages that are valid for the user AND
				// for which content exists in the email module
				var languages = from l in application.ValidLanguagesFor(resolver)
									 where module.HtmlContent.ContainsKey(l)
									 select l;

				// pick the best fit from among the languages that are valid
				// for the user, and for which there is HTML content in the module.
				// the preferred language choices, in order, are:
				// * if there are any valid languages and one of them matches the default language, use that
				// * if there are any valid languages and none matches the default language, use the first one
				// * if there are no valid languages, but there is html content for the default language, use that
				// the normal case will be that there is exactly one valid language, and we will use that,
				// whether it matches the default language or not
				if (languages.Contains(application.DefaultLanguage))
					language = application.DefaultLanguage;
				else if (languages.Count() > 0)
					language = languages.First();
				else if (module.HtmlContent.ContainsKey(application.DefaultLanguage))
					language = application.DefaultLanguage;
			}
			catch
			{
				throw;
			}

			return language;
		}


		public static Dictionary<string, string> SystemToDictionaryFor(User user)
		{
			Dictionary<string, string> dictionary = new Dictionary<string, string>();

			try
			{
				dictionary["TimeOfDay"] = PlatformIntegrationHelpers.TimeOfDayFor(user).ToString();
				dictionary["DateAndTime"] = PlatformIntegrationHelpers.DateAndTime().ToString();
			}
			catch
			{
				throw;
			}

			return dictionary;
		}

		public static Dictionary<string, string> UserToDictionary(User user)
		{
			Dictionary<string, string> dictionary = new Dictionary<string, string>();

			try
			{
				dictionary["User EUserId"] = user.EUserId.ToString();
				dictionary["User MemberNumber"] = user.MemberNumber.ToString();
				dictionary["User FirstName"] = user.FirstName.ToString();
				dictionary["User LastName"] = user.LastName.ToString();
				dictionary["User DateOfBirth"] = user.DateOfBirth.ToString();
				dictionary["User Age"] = user.Age().ToString();
				dictionary["User PhoneNumber"] = user.PrimaryPhone().ToString();
				dictionary["User StreetAddress1"] = user.Address.StreetAddress1.ToString();
				dictionary["User StreetAddress2"] = user.Address.StreetAddress2.ToString();
				dictionary["User City"] = user.Address.City.ToString();
				dictionary["User State"] = user.Address.State.ToString();
				dictionary["User ZipCode"] = user.Address.ZipCode.ToString();
				dictionary["User Country"] = user.Address.Country.ToString();
				dictionary["User TimeShift"] = user.TimeShift().ToString();
				dictionary["User LineOfBusiness"] = user.LineOfBusiness.ToString();
				dictionary["User Gender"] = user.Gender.ToString();
				dictionary["User MessageCount"] = user.Status.MessageCount.ToString();

				for (int ix = 0; ix < user.InfoFields.Count; ix++)
				{
					InfoBase infofield = user.InfoFields[ix];
					string key = string.Format("User.GetInfoNode({0})", infofield.FieldName);
					dictionary[key] = infofield.Value;
				}
			}
			catch
			{
				throw;
			}

			return dictionary;
		}

		/// <summary>
		/// TimeOfDay
		/// Adjust the current time by the user's time shift, then compare to 
		/// a system-defined constant to evaluate as AM or PM
		/// </summary>
		/// <returns>AM if the time-shift-adjusted current time is earlier than the constant, else PM</returns>
		public static string TimeOfDayFor(User user)
		{
			string timeOfDay = "AM";
			if (DateTime.Now.Hour > (Constants.DefaultDayTimeTransition - user.TimeShift()))
				timeOfDay = "PM";
			return timeOfDay;
		}

		/// <summary>
		/// DateAndTime
		/// Get the current time in a format useful to the platform integration code
		/// </summary>
		/// <returns>Current time in format MM/dd/yyyy HH:mm:ss</returns>
		public static string DateAndTime()
		{
			return DateTime.Now.ToString("MM/dd/yyyy HH:mm:ss");
		}

	}
}

