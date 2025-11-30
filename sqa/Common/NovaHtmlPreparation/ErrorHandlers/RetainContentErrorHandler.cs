using AngleSharp.Dom;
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
	/// This is useful for diagnostic debugging as it retains the original HTML of the element.
	/// </summary>
	public class RetainContentErrorHandler : BaseAddToCollectionErrorHandler
	{
		/// <summary>
		/// Singleton access to an instance.
		/// </summary>
		public static RetainContentErrorHandler Default
		{
			get {
				if (_default == null)
					_default = new RetainContentErrorHandler();
				return _default;
			}
		}
		private static RetainContentErrorHandler _default;

	}

}
