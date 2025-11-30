using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using AngleSharp.Dom;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlExplorers
{
	/// <summary>
	/// Supports ElizaDefinition plugin.
	/// </summary>
	/// <remarks>
	/// Its HTML pattern is:
	///  &lt;span class="elizadefinition" datatype="alternation|variable|parameter" data-retrievefrom="none|user|internal|system" error="true|false" &gt;Definition name case insensitive&lt;/span&gt;
	/// </remarks>
	public class ElizaDefinitionHtmlExplorer : BaseHtmlExplorer
	{
		protected override string Selector()
		{
			return ".elizadefinition";
		}

		protected override bool HasDefinitions()
		{
			return true;
		}

		/// <summary>
		/// Definition names are the inner content of the tag
		/// </summary>
		/// <param name="elementToExplore"></param>
		/// <param name="foundNames"></param>
		protected override void ScanDefinitionInElement(IElement elementToExplore, UniqueDefinitionNames foundNames)
		{
			foundNames.Add(elementToExplore.TextContent, elementToExplore);
		}
	}
}
