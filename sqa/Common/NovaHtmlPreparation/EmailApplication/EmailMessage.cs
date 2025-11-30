using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaHtmlPreparation.EmailApplication
{
	/// <summary>
	/// The result of generating a single email.
	/// </summary>
	public class EmailMessage
	{
		/// <summary>
		/// The text for the Email From field.
		/// </summary>
		[JsonProperty]
		public string From { get; set; }

		/// <summary>
		/// The text for the Email Subject field.
		/// </summary>
		[JsonProperty]
		public string Subject { get; set; }

		/// <summary>
		/// The HTML for the body, fully resolved by HtmlResolvers.
		/// It is expected to include the outer HTML tag, not just the inner content to the body.
		/// </summary>
		[JsonProperty]
		public string BodyAsHtml { get; set; }

		/// <summary>
		/// The text for the body as "plain text", fully resolved by HtmlResolvers.
		/// </summary>
		[JsonProperty]
		public string BodyAsPlainText { get; set; }

		/// <summary>
		/// A list of 0 or more errors found.
		/// </summary>
		[JsonProperty]
		public List<IErrorDetails> Errors {
			get
			{
				if (this.errors == null)
					this.errors = new List<IErrorDetails>();
				return this.errors;
			}
		}
		private List<IErrorDetails> errors = null;
	}
}
