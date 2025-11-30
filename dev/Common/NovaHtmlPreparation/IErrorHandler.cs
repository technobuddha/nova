using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Functions to accept the results of an error and handle them as needed.
	/// </summary>
	public interface IErrorHandler
	{
		/// <summary>
		/// For errors not associated with an HTML element (IElement).
		/// </summary>
		/// <param name="errorToReport">Details about the error. This function may add to its Data property.</param>
		/// <param name="errors">If the error is to be retained in a collection, add it to this one.</param>
		void Report(IErrorDetails errorToReport, IList<IErrorDetails> errors);

		/// <summary>
		/// For errors associated with an HTML element (IElement).
		/// </summary>
		/// <param name="htmlResolver">The HtmlResolver reporting this error.</param>
		/// <param name="htmlElement">The HTML element associated with this error. Typically a handler will
		/// link the element to the ErrorDetails by adding an id attribute with a Guid to the element and
		/// adding the same id name and value into ErrorDetails.Data.</param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errorToReport">Details about the error. This function may add to its Data property.</param>
		/// <param name="errors">If the error is to be retained in a collection, add it to this one.</param>
		void Report(IHtmlResolver htmlResolver, IElement htmlElement, IHtmlDocument document, IErrorDetails errorToReport, IList<IErrorDetails> errors);
	}
}
