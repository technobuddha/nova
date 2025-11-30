using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
//using Eliza.Nova.Common.ApplicationContent.Objects.Definitions.ValueResolvers;
using Eliza.Nova.Common.NovaHtmlPreparation.EmailApplication;
using Eliza.Nova.Common.NovaHtmlPreparation.ErrorHandlers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Generators
{
	/// <summary>
	/// Wrapper class around the NovaHtmlPreparation.EmailGenerator,
	/// designed for use with PlatformIntegration + Metras.
	/// </summary>
	public static class EmailMessageGenerator
	{
		/// <summary>
		/// Entry point that requires the module and language code to have been selected.
		/// </summary>
		/// <param name="completeApplication">Be sure this is wrapping around an EmailApplication.</param>
		/// <param name="definitionValueResolver">Generally use existing DefinitionValueResolver class
		/// with its RetrieveFromValueResolver set to the PlatformIntegrationValueResolver.</param>
		/// <param name="moduleName">Required.</param>
		/// <param name="languageCode">Required.</param>
		/// <returns></returns>
		/// <exception cref="Eliza.Nova.Common.NovaHtmlPreparation">For any error with data inside of
		/// the email that isn't so serious, and just needs the user to clean up their data.</exception>
		/// <exception cref="Exception">All kinds can occur for bugs and invalid setup.</exception>
		public static EmailMessage GenerateEmailMessageFor(
			CompleteApplication completeApplication, 
			DefinitionResolver definitionResolver,
//			IDefinitionValueResolver<string> definitionValueResolver,
			string moduleName, 
			string languageCode)
		{
			if (completeApplication == null)
				throw new ArgumentNullException(nameof(completeApplication));
			if (definitionResolver == null)
				throw new ArgumentNullException(nameof(definitionResolver));
			if (String.IsNullOrEmpty(moduleName))
				throw new ArgumentNullException(nameof(moduleName));
			if (String.IsNullOrEmpty(languageCode))
				throw new ArgumentNullException(nameof(languageCode));

			EmailGenerator emailGenerator = new EmailGenerator(completeApplication, definitionResolver, new ThrowExceptionErrorHandler());
			emailGenerator.RegisterDefaultResolvers();
			emailGenerator.BodyInnerHtmlOnly = false;
			emailGenerator.IncludeDocTypeTag = true;

			return emailGenerator.Generate(moduleName, languageCode);	// expect exceptions

		}
	}
}
