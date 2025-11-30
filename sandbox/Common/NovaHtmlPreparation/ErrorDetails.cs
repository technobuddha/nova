using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Implementation of IErrorDetails.
	/// </summary>
	public class ErrorDetails : IErrorDetails
	{
		public ErrorDetails(string source, string errorMessage)
		{
			this.Source = source;
			this.ErrorMessage = errorMessage;
		}
		/// <summary>
		/// A name for the source that generated the error, such as an HtmlResolver, the From or Subject field.
		/// </summary>
		[JsonProperty]
		public string Source { get; set; }

		/// <summary>
		/// Holds other details, determined by the creator of ErrorDetails and IErrorHandler.
		/// </summary>
		[JsonProperty]
		public Dictionary<string, string> Data { get; } = new Dictionary<string, string>();

		/// <summary>
		/// The error message
		/// </summary>
		[JsonProperty]
		public string ErrorMessage { get; set; }
	}
}
