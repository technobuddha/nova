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
	/// </summary>
	public abstract class BaseAddToCollectionErrorHandler : IErrorHandler
	{
		public BaseAddToCollectionErrorHandler()
		{
			IdGenerator = () => Guid.NewGuid().ToString();
		}
		public const string ErrorDataKeyId = "id";

		public const string DefaultClassNameForError = "error";

		public string ClassNameForError { get; set; } = DefaultClassNameForError;

		/// <summary>
		/// Supply the function that sets the ID. By default, supplies a Guid.
		/// Unit testing should supply a function that returns a fixed value.
		/// </summary>
		public Func<string> IdGenerator { get; set; }

		/// <summary>
		/// For errors not associated with an HTML element (IElement).
		/// </summary>
		/// <param name="errorToReport">Details about the error. This function may add to its Data property.</param>
		/// <param name="errors">If the error is to be retained in a collection, add it to this one.</param>
		public virtual void Report(IErrorDetails errorToReport, IList<IErrorDetails> errors)
		{
			errors.Add(errorToReport);
		}

		protected void ConnectElementAndErrorDetails(IElement htmlElement, IErrorDetails errorToReport)
		{
			string id = htmlElement.GetAttribute("id");
			if (id == null)
			{
				id = IdGenerator();
				htmlElement.SetAttribute("id", id);
			}
			errorToReport.Data.Add(ErrorDataKeyId, id);
		}

		/// <summary>
		/// For errors associated with an HTML element (IElement). It modifies the element with a class name, "error"
		/// and id with a guid. It modifies the ErrorDetails.Data to have the same id.
		/// </summary>
		/// <param name="htmlResolver">The HtmlResolver reporting this error.</param>
		/// <param name="htmlElement">The HTML element associated with this error.</param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errorToReport">Details about the error. This function may add to its Data property.</param>
		/// <param name="errors">If the error is to be retained in a collection, add it to this one.</param>
		public virtual void Report(IHtmlResolver htmlResolver, IElement htmlElement, IHtmlDocument document, IErrorDetails errorToReport, IList<IErrorDetails> errors)
		{
			htmlElement.ClassList.Add(ClassNameForError);
			ConnectElementAndErrorDetails(htmlElement, errorToReport);
			errors.Add(errorToReport);
		}
	}

}
