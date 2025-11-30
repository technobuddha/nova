using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	public interface IErrorDetails
	{
		/// <summary>
		/// A name for the source that generated the error, such as an HtmlResolver, the From or Subject field.
		/// </summary>
		string Source { get; set; }

		/// <summary>
		/// Holds other details, determined by the creator of ErrorDetails and IErrorHandler.
		/// </summary>
		Dictionary<string, string> Data { get; }

		/// <summary>
		/// The error message
		/// </summary>
		string ErrorMessage { get; set; }
	}
}
