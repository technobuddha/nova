using System.Collections.Generic;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers
{
	/// <summary>
	/// Supports the ElizaDefinition plugin for emails.
	/// It hosts the name of a Definition which is expected to be in the Application.Definitions.
	/// Resolution should replace its inner content with the value for the definition.
	/// The HTML of the widget is:
	/// <code>
	///  &lt;span class="elizadefinition" datatype="alternation|variable|parameter" retrievefrom="none|user|internal|system" error="true|false" &gt;Definition name case insensitive&lt;/span&gt;
	/// </code>
	/// </summary>
	public class ElizaDefinitionHtmlResolver : BaseHtmlResolver
	{
		public const string MainClassName = "elizadefinition";

		protected override IElement ResolveElement(IElement elementToResolve, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			string definitionValue;
			string definitionName = elementToResolve.InnerHtml;
			List<Function> functions = null;
			if (elementToResolve.HasAttribute("functions"))
			{
				try
				{
					functions = JsonConvert.DeserializeObject<List<Function>>(elementToResolve.GetAttribute("functions"));
				}
				catch (JsonException ex)
				{
					IErrorDetails errorDetails = new ErrorDetails(this.SourceName(), ex.Message);
					errorDetails.Data.Add(ErrorDataKeyFunctions, definitionName);
					this.Owner.ErrorHandler.Report(this, elementToResolve, document, errorDetails, errors);

					return null;					
				}
			}
			if (this.TryResolveDefinitionName(elementToResolve, document, definitionName, functions, errors, out definitionValue))
			{
				IElement newElement = document.CreateElement("span");
				newElement.TextContent = definitionValue;
				return newElement;
			}
			else
				return elementToResolve;
		}
		public override void ReplaceContentOnError(IElement element, IHtmlDocument document, IErrorDetails errorDetails)
		{
			// The innerHtml is the definition name. Its what we already want to show the user.
			// The caller can use the classes elizadefinition and error, along with datatype and retrievefrom attributes to develop style sheets
			// that provide impact.
		}


		protected override string Selector()
		{
			return $".{MainClassName}";
		}

		/// <summary>
		/// A name to insert into ErrorDetails.Source.
		/// </summary>
		/// <returns></returns>
		public override string SourceName()
		{
			return "Eliza Definition";
		}

	}
}
