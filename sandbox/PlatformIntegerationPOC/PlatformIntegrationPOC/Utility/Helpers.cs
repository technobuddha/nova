using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Xml;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Applications;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Conditions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Extensions;
//using Eliza.CloudX.ElizaUsers.ElizaUsersLib.Core;
using Eliza.ElizaUsers.Core;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions.ValueResolvers;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility
{
	/// <summary>
	/// PlatformIntegrationHelpers
	/// Helper and utility functions to support the integration of NOVA with Metras
	/// </summary>
	public static class PlatformIntegrationHelpers
	{
		public static string BestFitLanguageFor(EmailApplication application, EmailModule module, IDefinitionValueResolver resolver)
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
	}		
}

