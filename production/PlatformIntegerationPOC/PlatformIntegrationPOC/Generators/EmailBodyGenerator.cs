using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using AngleSharp.Extensions;
using AngleSharp.Html;
using AngleSharp.Parser.Html;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Applications;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Conditions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.ModuleComponents;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Serialization;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Extensions;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility;
//using Eliza.CloudX.ElizaUsers.ElizaUsersLib.Core;
using Eliza.ElizaUsers.Core;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions.ValueResolvers;
using PlatformIntegration.Exceptions;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Generators
{
	/// <summary>
	/// Detects dynamic content in a NOVA HTML Email application template and 
	/// interpolates values specific to the application and user to create a 
	/// fully rendered HTML email message ready to send to a specific member
	/// </summary>
	public class EmailBodyGenerator
	{
		public EmailBodyGenerator(IDefinitionValueResolver definitionValueResolver)
		{
			if (definitionValueResolver == null)
				throw new ArgumentNullException(nameof(definitionValueResolver));
			if (definitionValueResolver.Application is EmailApplication)
				this.DefinitionValueResolver = definitionValueResolver;
			else
				throw new ArgumentException("DefinitionValueResolver does not supply an EmailApplication.");
		}

		/// <summary>
		/// Resolves the values for Definition names. Includes User and System support.
		/// </summary>
		public IDefinitionValueResolver DefinitionValueResolver { get; private set; }

		public EmailApplication Application
		{
			get { return this.DefinitionValueResolver.Application as EmailApplication; }
		}

		/// <summary>
		/// GenerateHtmlFor
		/// Modify source HTML content from a NOVA email application to replace dynamic content
		/// placeholders with values specific to the application and user
		/// </summary>
		/// <param name="source">The source or original HTML content from the Nova email module</param>
		/// <returns>The fully rendered HTML email message</returns>
		public string GenerateHtmlFor(
			string source)
		{
			string html = null;

			try
			{
				HtmlParser htmlParser = new HtmlParser();
				IHtmlDocument htmlDocument = htmlParser.Parse(source);

				// dynamic variables - substitute values from the
				// runtime environment into the HTML document
				var dynamicVars = htmlDocument.QuerySelectorAll(Constants.ElizaDefinitionSelector);
				dynamicVars.ToList().ForEach(dvar =>
				{
					ProcessElizaDefinition(dvar);
				});

				// dynamic content - include or exclude HTML elements
				// based on the evaluation of conditions embedded in the markup
				var dynamicContentSelector = htmlDocument.QuerySelectorAll(Constants.DynamicContentSelector);
				dynamicContentSelector.ToList().ForEach(dcontent =>
				{
					ProcessDynamicContent(dcontent);
				});

				IElement bodySelector = htmlDocument.QuerySelector(Constants.BodySelector);
				if (bodySelector != null) { html = bodySelector.InnerHtml; }
			}
			catch
			{
				throw;
			}

			return html;
		}

		/// <summary>
		/// Supports the elizadefinition plugin's HTML pattern. It identifies the name of a definition in the element's HTML.
		/// Find the definition named by the dynamic variable
		/// Resolve the definition to a value in the context of the application and user
		/// Replace the content of the element containing the dynamic variable with the resolved value
		/// </summary>
		/// <param name="element">The element containing the definition name</param>
		protected void ProcessElizaDefinition(IElement element)
		{
			element.TextContent = this.DefinitionValueResolver.Resolve(element.InnerHtml);
		}

		/// <summary>
		/// Navigate through a set of potential HTML contents
		/// Evaluate the rule associated with each to see if it should be included in the rendered HTML email body
		/// If no rule evaluates to true, see if there is a default or "otherwise" content block
		/// Replace the dynamic content element with the content whose rule evaluated to true, or the content
		/// of the "otherwise" block if present and no rule evaluated to true.
		/// </summary>
		/// <param name="element">The element containing the dynamic content</param>
		protected void ProcessDynamicContent(IElement element)
		{
			//List<IElement> contentList = new List<IElement>();
			IElement dynContent = null;

			try
			{
				// find all the dynamic boxes in the element
				var boxesSelector = element.QuerySelectorAll(Constants.DynamicContentBoxesSelector);

				// find all of the dynamic box (singular) elements in the boxes (plural) element
				var boxSelector = boxesSelector.First().QuerySelectorAll(Constants.DynamicContentBoxSelector);

				// evaluate each dynamic box to see if its content should be included
				foreach (IElement box in boxSelector)
				{
					// within each box we should find a title, some content, and a rule for whether the content should be included
					var title = box.QuerySelector(Constants.DynamicContentTitleSelector);
					var content = box.QuerySelector(Constants.DynamicContentContentSelector);
					var rule = box.QuerySelector(Constants.DynamicContentRulesSelector);

					// the rule and content are required
					if (content == null) { throw new BadHtmlFoundException(Constants.ElizaDynContentPluginName, element.OuterHtml, "Content not found."); }
					if (rule == null) { throw new BadHtmlFoundException(Constants.ElizaDynContentPluginName, element.OuterHtml, "Rule not found."); } 
					// get the text from the rule
					string ruleText = rule.TextContent;

					// evaluate the rule to see if the content should be included
					// * marshal a condition out of the rules element
					// * evaluate the condition to see if the content should be included
					// * if we can't marshal a condition, see if this is an "otherwise" element
					// * if it is, include the content
					Condition condition;

					if (TryForCondition(rule.TextContent, element, out condition))
					{
						if (condition.Evaluate(this.DefinitionValueResolver))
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
					element.Remove();
				}
				else
				{
					// remove the current contents of the element
					element.Children.ToList().ForEach(child => child.Remove());
					// add back the content elements we want to retain
					element.AppendElement(dynContent);
				}
			}
			catch
			{
				throw;
			}
		}

		/// <summary>
		/// TryForConditionExpression
		/// See if the rule text from the dynamic content can be marshaled as a Condition
		/// Condition is an abstract class, we will call through to dedicated marshaling functions
		/// for various condition subtypes to create the condition instance.
		/// </summary>
		/// <param name="text">The rule text</param>
		/// <param name="expression">The Condition to create</param>
		/// <returns>True if the rule text can be marshaled into a Condition of any kind, else false</returns>
		private static bool TryForCondition(string text, IElement element, out Condition condition)
		{
			if (text.Contains("$type"))
			{
				try
				{
					condition = BasicSerializer.DeserializeFromJson<Condition>(text);
				}
				catch (Exception e)
				{
					throw new BadHtmlFoundException(Constants.ElizaDynContentPluginName, element.OuterHtml, "JSON could not be parsed.", e);
				}
				return true;
			}
			condition = null;
			return false;
		}

		/// <summary>
		/// TryForOtherwise
		/// See if the rule text is populated and equal to "otherwise_rule"
		/// </summary>
		/// <param name="text"></param>
		/// <returns>True if the rule text is populated and equal to "otherwise_rule", else false</returns>
		private static bool TryForOtherwise(string text)
		{
			if (string.IsNullOrWhiteSpace(text))
				return false;

			char[] trimchars = { '\"', '\'' };
			string trimmedText = text.Trim(trimchars);

			if (string.IsNullOrWhiteSpace(trimmedText))
				return false;

			return trimmedText.ToLower().CompareTo("otherwise_rule") == 0;
		}
#if false
		/// <summary>
		/// TryForConditionExpression
		/// See if the rule text from the dynamic content can be marshaled as a ConditionExpression instance
		/// </summary>
		/// <param name="text">The rule text</param>
		/// <param name="expression">The ConditionExpression to create</param>
		/// <returns>True if the rule text can be marshaled into a ConditionExpression, else false</returns>
		private static bool TryForConditionExpression(string text, out ConditionExpression expression)
		{
			bool ok = false;
			ConditionExpression cx = null;

			try
			{
				cx = BasicSerializer.DeserializeFromJson<ConditionExpression>(text);
				ok = true;
			}
			catch
			{
			}

			expression = (ok) ? cx : null;
			return ok;
		}

		/// <summary>
		/// TryForConditionDateExpression
		/// See if the rule text from the dynamic content can be marshaled as a ConditionDateExpression instance
		/// </summary>
		/// <param name="text">The rule text</param>
		/// <param name="expression">The ConditionDateExpression to create</param>
		/// <returns>True if the rule text can be marshaled into a ConditionDateExpression, else false</returns>
		private static bool TryForConditionDateExpression(string text, out ConditionDateExpression expression)
		{
			bool ok = false;
			ConditionDateExpression cdx = null;

			try
			{
				cdx = BasicSerializer.DeserializeFromJson<ConditionDateExpression>(text);
				ok = true;
			}
			catch
			{
			}

			expression = (ok) ? cdx : null;
			return ok;
		}

		/// <summary>
		/// TryForConditionDateIntervalExpression
		/// See if the rule text from the dynamic content can be marshaled as a ConditionDateIntervalExpression instance
		/// </summary>
		/// <param name="text">The rule text</param>
		/// <param name="expression">The ConditionDateIntervalExpression to create</param>
		/// <returns>True if the rule text can be marshaled into a ConditionDateIntervalExpression, else false</returns>
		private static bool TryForConditionDateIntervalExpression(string text, out ConditionDateIntervalExpression expression)
		{
			bool ok = false;
			ConditionDateIntervalExpression cdix = null;

			try
			{
				cdix = BasicSerializer.DeserializeFromJson<ConditionDateIntervalExpression>(text);
				ok = true;
			}
			catch
			{
			}

			expression = (ok) ? cdix : null;
			return ok;
		}


		/// <summary>
		/// TryForConditionGroup
		/// See if the rule text from the dynamic content can be marshaled as a ConditionGroup instance
		/// </summary>
		/// <param name="text">The rule text</param>
		/// <param name="conditionGroup">The ConditionGroup to create</param>
		/// <returns>True if the rule text can be marshaled into a ConditionGroup, else false</returns>
		private static bool TryForConditionGroup(string text, out ConditionGroup conditionGroup)
		{
			bool ok = false;
			ConditionGroup cg = null;

			try
			{
				cg = BasicSerializer.DeserializeFromJson<ConditionGroup>(text);
				ok = true;
			}
			catch
			{
			}

			conditionGroup = (ok) ? cg : null;
			return ok;
		}

#endif
	}
}
