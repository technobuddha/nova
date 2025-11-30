using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Shares configuration details about any HtmlGenerator with supporting objects.
	/// </summary>
	public interface IHtmlGenerator
	{
		/// <summary>
		/// The Application that will be used for all calls to Generate().
		/// </summary>
		CompleteApplication Application { get; }

		/// <summary>
		/// Resolves values from definition names.
		/// </summary>
		DefinitionResolver DefinitionResolver { get; }

		/// <summary>
		/// Called to process an IErrorDetails object after an error occurs.
		/// </summary>
		IErrorHandler ErrorHandler { get; }

		/// <summary>
		/// Attaches a resolver. It should assign resolver.Owner to itself.
		/// </summary>
		/// <param name="resolver"></param>
		void RegisterHtmlResolver(IHtmlResolver resolver);


	}
}
