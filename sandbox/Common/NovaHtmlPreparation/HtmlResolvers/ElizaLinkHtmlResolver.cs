using System.Collections.Generic;
using System.Linq;
using System.Text;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers
{
	/// <summary>
	/// Supports the ElizaLink plugin for emails.
	/// It supports all "A" tags with an href attribute. It modifies the href attribute's content,
	/// treating its value as both static text and definitions. It replaces those definitions with its value.
	/// </summary>
	public class ElizaLinkHtmlResolver : BaseHtmlResolver
	{
		public const string MainClassName = "ElizaLink";

		protected override IElement ResolveElement(IElement elementToResolve, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			elementToResolve.RemoveAttribute("error");
			string url = elementToResolve.GetAttribute("href");
			if (url != null)
			{
				if (url.Contains(PromptList.StartOfDefinitionSymbol))
				{
					try
					{
						PromptList pl = new PromptList();
						pl.SetText(url);
						url = pl.Display(this.Owner.DefinitionResolver);
						elementToResolve.SetAttribute("href", url);
					}
					catch (CouldNotResolveDefinitionException ex)
					{
						IErrorDetails errorDetails = new ErrorDetails(this.SourceName(), ex.Message);
						errorDetails.Data.Add(ErrorDataKeyDefinitionName, ex.VariableName);
						this.Owner.ErrorHandler.Report(this, elementToResolve, document, errorDetails, errors);
					}

				}
			}
			return elementToResolve;
		}
		public override void ReplaceContentOnError(IElement element, IHtmlDocument document, IErrorDetails errorDetails)
		{
			StringBuilder sb = new StringBuilder();
			string url = element.GetAttribute("href");
			if (url != null)
			{
				sb.Append("<span class='urlFound'>");
				sb.Append(url);
				sb.Append("</span><br />");
				element.RemoveAttribute("href");	// so the UI doesn't act on the invalid URL hyperlink
			}
			sb.Append($"<span class='errorMessage'>Error found:{errorDetails.ErrorMessage}</span>");

			element.InnerHtml = sb.ToString();
		}


		protected override string Selector()
		{
			return "a[href]";
		}

		/// <summary>
		/// A name to insert into ErrorDetails.Source.
		/// </summary>
		/// <returns></returns>
		public override string SourceName()
		{
			return "Eliza Link";
		}

	}
}
