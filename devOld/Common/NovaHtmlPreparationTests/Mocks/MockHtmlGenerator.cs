using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.NovaHtmlPreparation;

namespace Eliza.Nova.Common.NovaHtmlPreparationTests.Mocks
{
	public class MockHtmlGenerator : IHtmlGenerator
	{
		public CompleteApplication Application { get; set; }

		public DefinitionResolver DefinitionResolver { get; set; }

		public IErrorHandler ErrorHandler { get; set; }

		public void RegisterHtmlResolver(IHtmlResolver resolver)
		{
			throw new NotImplementedException();
		}
	}
}
