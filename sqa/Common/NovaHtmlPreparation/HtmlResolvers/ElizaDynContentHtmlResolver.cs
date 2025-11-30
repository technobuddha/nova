using System;
using System.Collections.Generic;
using System.Linq;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using AngleSharp.Extensions;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Serialization;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers
{
	/// <summary>
	/// Supports the ElizaDynContent plugin for emails.
	/// It provides a single block of html content selected from amongst many based on a rule on each html content.
	/// The HTML of the widget is:
	/// <code>
	///  &lt;div class="elizadyncontent" error="true|false" &gt;
	///    &lt;div class="elizadyncontent_boxes" &gt;												--- wraps all conditions
	///		&lt;div class="elizadyncontent_box" &gt;												--- wraps one condition
	///			&lt;div class="elizadyncontent-title"&gt;text for a title&lt;/div&gt;    --- this is not used by the HtmlResolver
	///			&lt;div class="elizadyncontent-content"&gt;HTML to display&lt;/div&gt;    --- this is the replacement for HtmlResolver to use based on which box was selected by the rule.
	///			&lt;div class="elizadyncontent-rules"&gt;condition as JSON or 'otherwise_rule'&lt;/div&gt;    --- used to select the right box.
	///		&lt;/div&gt;
	///    &lt;/div&gt;
	///  &lt;/div&gt;
	/// </code>
	/// </summary>
	[Obsolete]
	public class ElizaDynContentHtmlResolver : BaseHtmlResolver
	{
		const string DynamicContentSelector = ".elizadyncontent";
		const string DynamicContentBoxesSelector = ".elizadyncontent_boxes";
		const string DynamicContentBoxSelector = ".elizadyncontent_box";
		const string DynamicContentTitleSelector = ".elizadyncontent-title";
		const string DynamicContentContentSelector = ".elizadyncontent-content";
		const string DynamicContentRulesSelector = ".elizadyncontent_rules";
		protected override IElement ResolveElement(IElement elementToResolve, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			try
			{
				//List<IElement> contentList = new List<IElement>();
				IElement dynContent = null;

				// find all the dynamic boxes in the element
				var boxesSelector = elementToResolve.QuerySelectorAll(DynamicContentBoxesSelector);
				if (boxesSelector == null)
				{
					this.Owner.ErrorHandler.Report(this, elementToResolve, document, new ErrorDetails(this.SourceName(), "elizadyncontent-boxes class not found."), errors);
					throw new StopProcessingException();
				}


				// find all of the dynamic box (singular) elements in the boxes (plural) element
				var boxSelector = boxesSelector.First().QuerySelectorAll(DynamicContentBoxSelector);
				if (boxSelector == null)
				{
					this.Owner.ErrorHandler.Report(this, elementToResolve, document, new ErrorDetails(this.SourceName(), "elizadyncontent-box class not found."), errors);
					throw new StopProcessingException();
				}

				// evaluate each dynamic box to see if its content should be included
				foreach (IElement box in boxSelector)
				{
					var content = box.QuerySelector(DynamicContentContentSelector);
					var rule = box.QuerySelector(DynamicContentRulesSelector);

					if (content == null)
					{
						this.Owner.ErrorHandler.Report(this, elementToResolve, document, new ErrorDetails(this.SourceName(), "elizadyncontent-content not found."), errors);
						throw new StopProcessingException();
					}
					if (rule == null)
					{
						this.Owner.ErrorHandler.Report(this, elementToResolve, document, new ErrorDetails(this.SourceName(), "elizadyncontent-rule not found."), errors);
						throw new StopProcessingException();
					}

					// evaluate the rule to see if the content should be included
					// * marshal a condition out of the rules element
					// * evaluate the condition to see if the content should be included
					// * if we can't marshal a condition, see if this is an "otherwise" element
					// * if it is, include the content
					Condition condition;

					if (TryForCondition(rule.TextContent, elementToResolve, document, errors, out condition))
					{
						if (condition.Evaluate(this.Owner.DefinitionResolver))
						{
							dynContent = content;
						}
					}
					else if (TryForOtherwise(rule.TextContent))
					{
						if (dynContent == null)
						{
							dynContent = content;
						}
					}

					// the first match wins
					if (dynContent != null)
					{
						break;
					}
				}

				// if none of the dynamic contents of the element
				// are to be retained, just remove the element
				if (dynContent == null)
				{
					return null;
				}
				else
				{
					IElement newElement = document.CreateElement("div");  // we may need to let the user select between div, p, and, span.
					newElement.AppendElement(dynContent);
					return newElement;
				}
			}
			catch (StopProcessingException)
			{
				// it just skips this element, leaving it as is. The ErrorHandler may have modified elementToResolve already.
			}
			return elementToResolve;
		}

		/// <summary>
		/// See if the rule text from the dynamic content can be marshaled as a Condition
		/// Condition is an abstract class, we will call through to dedicated marshaling functions
		/// for various condition subtypes to create the condition instance.
		/// </summary>
		/// <param name="ruleAsJson">The rule text</param>
		/// <returns>True if the rule text can be marshaled into a Condition of any kind, else false</returns>
		private bool TryForCondition(string ruleAsJson, IElement element, IHtmlDocument document, IList<IErrorDetails> errors, out Condition condition)
		{
			if (ruleAsJson.Contains("$type"))
			{
				try
				{
					condition = BasicSerializer.DeserializeFromJson<Condition>(ruleAsJson);
					return true;
				}
				catch (Exception)
				{
					this.Owner.ErrorHandler.Report(this, element, document, new ErrorDetails(this.SourceName(), "JSON for the Rule could not be parsed."), errors);
					throw new StopProcessingException();
				}
			}
			condition = null;
			return false;
		}

		/// <summary>
		/// See if the rule text is populated and equal to "otherwise_rule"
		/// </summary>
		/// <param name="ruleText"></param>
		/// <returns>True if the rule text is populated and equal to "otherwise_rule", else false</returns>
		private bool TryForOtherwise(string ruleText)
		{
			if (string.IsNullOrWhiteSpace(ruleText))
				return false;

			char[] trimchars = { '\"', '\'' };
			string trimmedText = ruleText.Trim(trimchars);

			if (string.IsNullOrWhiteSpace(trimmedText))
				return false;

			return trimmedText.ToLower().CompareTo("otherwise_rule") == 0;
		}
		public override void ReplaceContentOnError(IElement element, IHtmlDocument document, IErrorDetails errorDetails)
		{
			element.InnerHtml = $"<span>Error found:{errorDetails.ErrorMessage}.</span>";
		}


		protected override string Selector()
		{
			return DynamicContentSelector;
		}

		/// <summary>
		/// A name to insert into ErrorDetails.Source.
		/// </summary>
		/// <returns></returns>
		public override string SourceName()
		{
			return "Eliza DynContent";
		}

		class StopProcessingException : Exception { }
	}
}
