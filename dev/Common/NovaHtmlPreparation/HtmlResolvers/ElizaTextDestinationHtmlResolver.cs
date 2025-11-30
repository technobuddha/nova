using System.Collections.Generic;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers
{
	/// <summary>
	/// Supports the ElizaTextDestination plugin for emails.
	/// Html content and plain text content can have exclusive blocks, enclosed
	/// by either a p or span tag with the attribute destination=html|text.
	/// This resolver must run before the others, and needs to know which elements
	/// to discard.
	/// </summary>
	public class ElizaTextDestinationHtmlResolver : BaseHtmlResolver
	{
		public ElizaTextDestinationHtmlResolver()
		{
		}

		/// <summary>
		/// The value for the destination attribute to discard. Either "html" or "text".
		/// </summary>
		public string DiscardName { get; set; } = "text";

		protected override IElement ResolveElement(IElement elementToResolve, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			return null;	// indicates removal
		}

		protected override string Selector()
		{
			return $"[destination={DiscardName}]";
		}

		/// <summary>
		/// A name to insert into ErrorDetails.Source.
		/// </summary>
		/// <returns></returns>
		public override string SourceName()
		{
			return "Eliza Text Destination";
		}

	}
}
