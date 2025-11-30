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
	/// An error handler that responses with an ErrorDetailsException.
	/// It does not modify any elements or modify ErrorDetails.Data.
	/// </summary>
	public class ThrowExceptionErrorHandler : IErrorHandler
	{
		/// <summary>
		/// Singleton access to an instance.
		/// </summary>
		public static ThrowExceptionErrorHandler Default
		{
			get {
				if (_default == null)
					_default = new ThrowExceptionErrorHandler();
				return _default;
			}
		}
		private static ThrowExceptionErrorHandler _default;

		/// <summary>
		/// For errors not associated with an HTML element (IElement).
		/// </summary>
		/// <param name="errorToReport">Details about the error. This function may add to its Data property.</param>
		/// <param name="errors">If the error is to be retained in a collection, add it to this one.</param>
		public virtual void Report(IErrorDetails errorToReport, IList<IErrorDetails> errors)
		{
			throw new ErrorDetailsException(errorToReport);
		}

		/// <summary>
		/// For errors associated with an HTML element (IElement).
		/// </summary>
		/// <param name="htmlResolver">The HtmlResolver reporting this error.</param>
		/// <param name="htmlElement">The HTML element associated with this error.</param>
		/// <param name="errorToReport">Details about the error. This function may add to its Data property.</param>
		/// <param name="errors">If the error is to be retained in a collection, add it to this one.</param>
		public virtual void Report(IHtmlResolver htmlResolver, IElement htmlElement, IHtmlDocument document, IErrorDetails errorToReport, IList<IErrorDetails> errors)
		{
			throw new ErrorDetailsException(errorToReport);
		}
	}

}
