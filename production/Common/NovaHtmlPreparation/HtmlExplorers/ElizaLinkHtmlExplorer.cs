using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using AngleSharp.Dom;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlExplorers
{
	/// <summary>
	/// Supports the ElizaLink plugin for emails.
	/// It supports all "A" tags with an href attribute. It modifies the href attribute's content,
	/// treating its value as both static text and definitions. It replaces those definitions with its value.
	/// </summary>
	public class ElizaLinkHtmlExplorer : BaseHtmlExplorer
	{
		protected override string Selector()
		{
			return "a[href]";
		}

		protected override bool HasDefinitions()
		{
			return true;
		}

		protected override void ScanDefinitionInElement(IElement elementToExplore, UniqueDefinitionNames foundNames)
		{
			try
			{
				PromptList promptList = ToPromptList(elementToExplore);
				promptList.ScanDefinitions(foundNames, elementToExplore);
			}
			catch (Exception)
			{
				// don't care if there was an error on bad data.
			}
		}

		/// <summary>
		/// Converts the URL into a PromptList.
		/// </summary>
		/// <param name="elementToExplore"></param>
		/// <returns>The PromptList or null.</returns>
		protected PromptList ToPromptList(IElement elementToExplore)
		{
			string url = elementToExplore.GetAttribute("href");
			if (url != null)
			{
				if (url.Contains(PromptList.StartOfDefinitionSymbol))
				{
					PromptList pl = new PromptList();
					pl.SetText(url);	// may throw an exception
					return pl;
				}
			}
			return null;
		}
	}
}
