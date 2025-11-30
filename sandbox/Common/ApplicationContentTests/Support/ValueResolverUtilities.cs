using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContentTests.Support
{
	public class ValueResolverUtilities
	{
		public static DefinitionResolver CreateDefinitionResolverWithLoadedApp()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddAlternations(app);
			TestApplication.AddUserParameters(app);
			TestApplication.AddUserVariables(app);
			TestApplication.AddConstants(app);
			TestApplication.AddDefinitionLists(app);

			return TestApplication.CreateDefinitionResolver(app);
		}
		public static DefinitionResolver CreateMockValueProcessor(string languageCode)
		{
			DefinitionResolver resolver = CreateDefinitionResolverWithLoadedApp();
			resolver.SetLanguage(languageCode);
			return resolver;
		}

		public static DefinitionResolver CreateDefinitionResolverWithRetrievableDefinition(RetrievableDefinition definition, string value)
		{
			Application app = TestApplication.CreateApplication();
			app.SetDefinition(definition);
			return new DefinitionResolver(app);

		}

	}
}
