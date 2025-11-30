using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlExplorers
{
	/// <summary>
	/// Supports the ElizaCondition plugin for emails.
	/// Each ElizaCondition hosts html content that will only be output based on a Condition (rule)
	/// that selects it.
	/// It can be part of a group. In that case, only the first rule matched gets the html content output.
	/// If no rule matches and the group has an OTHERWISE elizacondition, that OTHERWISE's html content is output.
	/// </summary>
	/// <remarks>
	/// The HTML of the widget is:
	/// <code>
   /// &lt;div class="elizacondition" error="true|false" logicgroup="name"&gt;
	///	&lt;div class="elizacondition-json"&gt;{ [JSON representing the Condition class's data except when this is an OTHERWISE elizacondition] }&lt;/div&gt;
	///	&lt;div class="elizacondition-header"&gt;
	///		['WHEN' + Textual description of the condition or 'OTHERWISE']
	///	&lt;/div&gt;
	///	&lt;div class="elizacondition-content"&gt;
	///		[Html content to output]
	///	&lt;/div&gt;
	/// &lt;/div&gt;
	/// </code>
	/// Notes:
	/// * Find these plugins by looking for the class 'elizacondition'.
	/// * Find all in a group by looking for '.elizacondition[logicgroup=groupname]'.
	/// * If the condition does not have a group, the logicgroup attribute will have a value of 'none'.
	/// * class 'elizacondition-json' has inner html of json that converts to a Condition subclass or is empty,
	///   which means it is an OTHERWISE clause.
	/// * Entire widget gets fully removed. If its html content is retained, it will be replaced by the entire html content
	///   in 'elizacondition-content'.
	/// </remarks>
	public class ElizaConditionHtmlExplorer: BaseHtmlExplorer
	{
		protected override string Selector()
		{
			return ".elizacondition";
		}

		protected override bool HasDefinitions()
		{
			return true;
		}

		protected override void ScanDefinitionInElement(IElement elementToExplore, UniqueDefinitionNames foundNames)
		{
			try
			{
				Condition condition = ResolveCondition(elementToExplore);
				if (condition != null)
					condition.ScanDefinitions(foundNames);
			}
			catch (Exception)
			{
				// ignore exceptions. Don't care if there is bad data.
			}
		}

		/// <summary>
		/// Looks in the elizacondition-json tag's innerhtml for Json.
		/// If found, it is a Condition and its converted and returned.
		/// If not found, it is an OTHERWISE clause and null is returned.
		/// </summary>
		/// <param name="elizacondition"></param>
		/// <returns>Condition object or null for Otherwise</returns>
		protected Condition ResolveCondition(IElement elizacondition)
		{
			IElement jsonHost = elizacondition.QuerySelector(ElizaConditionHtmlResolver.ChildJsonSelector);
			if (jsonHost == null)
			{
				throw new NotSupportedException();
			}
			string ruleAsJson = jsonHost.TextContent;
			if (!String.IsNullOrWhiteSpace(ruleAsJson))
			{
				return BasicSerializer.DeserializeFromJson<Condition>(ruleAsJson);	// may throw an exception
			}
			return null;	// indicates "OTHERWISE"
		}
	}
}
