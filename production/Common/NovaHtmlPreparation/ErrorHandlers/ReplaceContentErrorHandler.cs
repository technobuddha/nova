using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaHtmlPreparation.ErrorHandlers
{
	/// <summary>
	/// An error handler that adds the errorToReport into the errors collection.
	/// It modifies the Html Element with the style sheet class "error"
	/// and connects the element to the errorToReports by adding an id name/value
	/// pair to each.
	/// It lets the HtmlResolver replace the content of each element.
	/// </summary>
	public class ReplaceContentErrorHandler : BaseAddToCollectionErrorHandler
	{
		/// <summary>
		/// Singleton access to an instance.
		/// </summary>
		public static ReplaceContentErrorHandler Default
		{
			get {
				if (_default == null)
					_default = new ReplaceContentErrorHandler();
				return _default;
			}
		}
		private static ReplaceContentErrorHandler _default;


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
		public override void Report(IHtmlResolver htmlResolver, IElement htmlElement, IHtmlDocument document, IErrorDetails errorToReport, IList<IErrorDetails> errors)
		{
			base.Report(htmlResolver, htmlElement, document, errorToReport, errors);
			htmlResolver.ReplaceContentOnError(htmlElement, document, errorToReport);
			htmlElement.SetAttribute("title", errorToReport.ErrorMessage);
		}
	}

}
