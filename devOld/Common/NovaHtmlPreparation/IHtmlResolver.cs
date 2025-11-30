using System.Collections.Generic;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Each takes an AngleSharp collection of elements. It explores and modifies it as needed.
	/// </summary>
	public interface IHtmlResolver
	{
		/// <summary>
		/// The HtmlGenerator that owns this. It contains CompleteApplication, IErrorHandler and IDefinitionValueResolver info.
		/// </summary>
		IHtmlGenerator Owner { get; set; }

		/// <summary>
		/// Looks through elements to find items that it supports and modifies them if needed.
		/// </summary>
		/// <param name="rootElement">The root element to search and modify.</param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errors">Any errors found need to be added here.</param>
		void Resolve(IElement rootElement, IHtmlDocument document, IList<IErrorDetails> errors);

		/// <summary>
		/// Called by some error handles to let the html resolver replace the content of the element
		/// with something specific to the HtmlResolver. This replacement can be a full removal of content,
		/// or be something to show the user.
		/// </summary>
		/// <param name="element"></param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errorDetails"></param>
		void ReplaceContentOnError(IElement element, IHtmlDocument document, IErrorDetails errorDetails);
	}
}
