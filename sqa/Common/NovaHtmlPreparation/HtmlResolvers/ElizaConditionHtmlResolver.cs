using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using AngleSharp.Extensions;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Serialization;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers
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
	public class ElizaConditionHtmlResolver : IHtmlResolver
	{
		public const string MainClassName = "elizacondition";
		public const string ChildJsonClassName = MainClassName + "-json";
		public const string ChildContentClassName = MainClassName + "-content";
		public const string ChildHeaderClassName = MainClassName + "-header";
		public const string WidgetSelector = "." + MainClassName;
		public const string ChildJsonSelector = "." + ChildJsonClassName;
		public const string ChildContentSelector = "." + ChildContentClassName;
		public const string ChildHeaderSelector = "." + ChildHeaderClassName;

		public const string LogicGroupAttributeName = "logicgroup";
		public const string NameWhenNotInGroup = "none";

		public const string ErrorMessageMissingJson = "Invalid widget. Missing elizacondition-json element.";
		public const string ErrorMessageInvalidJson = "Invalid widget. The elizacondition-json field has invalid inner content. It should be JSON representing a condition.";
		public const string ErrorMessageMissingContent = "";

		/// <summary>
		/// The HtmlGenerator that owns this. It contains CompleteApplication, IErrorHandler and IDefinitionValueResolver info.
		/// </summary>
		public IHtmlGenerator Owner { get; set; }

		/// <summary>
		/// Looks through elements to find items that it supports and modifies them if needed.
		/// </summary>
		/// <remarks>
		/// <para>Works one group at a time. Once a group is complete, expect all of its original HTML
		/// to have been deleted. If there was a match to the condition or Otherwise, the html content
		/// for that match has replaced the original.</para>
		/// <para>When the group name is "none", every instance has its condition evaluated
		/// to determine if there will be a replacement. Past conditions in group="none" do
		/// not prevent later ones from being included.</para>
		/// </remarks>
		/// <param name="rootElement">The root element to search and modify.</param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errors">Any errors found need to be added here.</param>
		public virtual void Resolve(IElement rootElement, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			string[] groupNames = { "group1", "group2", "group3" , "group4" , "group5" , "group6" ,
				"group7" , "group8" , "group9" , "group10" , "group11", "group12", NameWhenNotInGroup  };
			foreach (string groupName in groupNames)
			{
				// Each elementToResolve will get marked with the class 'processed' once finished.
				// That will exclude it from being retrieved again.
				IElement elizaConditionWidget = null;
				bool caseResolved = false;
				IElement firstOtherwiseFound = null;
				while ((elizaConditionWidget = this.GetFirstInLogicGroup(groupName, rootElement)) != null)
				{
					IElement resultElement = null;	// if it stays null, indicates to delete elizaConditionWidget
					if (!caseResolved)
						try
						{
							Condition resolvedCondition = ResolveCondition(elizaConditionWidget, document, errors);
							if (resolvedCondition != null)
							{
								try
								{
									if (resolvedCondition.Evaluate(this.Owner.DefinitionResolver))
									{
										if (groupName != NameWhenNotInGroup)
											caseResolved = true;
										resultElement = CreateReplacement(elizaConditionWidget, document, errors);
									}
								}
								catch (CouldNotResolveDefinitionException ex)
								{
									this.Owner.ErrorHandler.Report(this, elizaConditionWidget, document, new ErrorDetails(this.SourceName(), ex.Message), errors);
									throw new StopProcessingException();

								}
								catch (ConditionEvaluationException ex)
								{
									this.Owner.ErrorHandler.Report(this, elizaConditionWidget, document, new ErrorDetails(this.SourceName(), ex.Message), errors);
									throw new StopProcessingException();

								}
								// if evaluate was false, expect it to be deleted (resultElement = null)
							}
							else if (groupName != NameWhenNotInGroup) // otherwise clause
							{
								if (firstOtherwiseFound == null)
								{
									firstOtherwiseFound = elizaConditionWidget;
									resultElement = elizaConditionWidget;	// hang onto it for a bit longer
								}
							}
						}
						catch (StopProcessingException)
						{
							resultElement = elizaConditionWidget;
						}
					if (resultElement == null)
					{
						elizaConditionWidget.Remove();
					}
					else if (elizaConditionWidget != resultElement)
					{
						elizaConditionWidget.Replace(resultElement);
					}
					if (resultElement != null)
						resultElement.ClassList.Add("processed");
				}

				if (firstOtherwiseFound != null)
				{
					if (caseResolved)
						firstOtherwiseFound.Remove();
					else
					{
						IElement resultElement = CreateReplacement(firstOtherwiseFound, document, errors);
						firstOtherwiseFound.Replace(resultElement);
					}
				}

				rootElement.QuerySelectorAll(".processed").ToList().ForEach(el =>
				{
					el.ClassList.Remove("processed");
					if (el.ClassList.Length == 0)
						el.RemoveAttribute("class");	// AngleSharp keeps an empty class attribute around if ClassList is empty...
				});
			}
		}

		/// <summary>
		/// Returns the first element that matches the selector but does not have the class 'processed'.
		/// </summary>
		/// <param name="rootElement"></param>
		/// <returns></returns>
		protected virtual IElement GetFirstInLogicGroup(string groupName, IElement rootElement)
		{
			return rootElement.QuerySelector($"{WidgetSelector}[{LogicGroupAttributeName}={groupName}]:not(.processed)");
		}

		/// <summary>
		/// Looks in the elizacondition-json tag's innerhtml for Json.
		/// If found, it is a Condition and its converted and returned.
		/// If not found, it is an OTHERWISE clause and null is returned.
		/// </summary>
		/// <param name="elizacondition"></param>
		/// <param name="document"></param>
		/// <param name="errors"></param>
		/// <returns>Condition object or null for Otherwise</returns>
		protected Condition ResolveCondition(IElement elizacondition, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			IElement jsonHost = elizacondition.QuerySelector(ChildJsonSelector);
			if (jsonHost == null)
			{
				this.Owner.ErrorHandler.Report(this, elizacondition, document, new ErrorDetails(this.SourceName(), ErrorMessageMissingJson), errors);
				throw new StopProcessingException();
			}
			string ruleAsJson = jsonHost.TextContent;
			if (!String.IsNullOrWhiteSpace(ruleAsJson))
			{
				try
				{
					return BasicSerializer.DeserializeFromJson<Condition>(ruleAsJson);
				}
				catch (Exception)
				{
					this.Owner.ErrorHandler.Report(this, elizacondition, document, new ErrorDetails(this.SourceName(), ErrorMessageInvalidJson), errors);
					throw new StopProcessingException();
				}
			}
			return null;	// indicates "OTHERWISE"
		}

		protected IElement CreateReplacement(IElement elizaConditionWidget, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			IElement contentContainer = elizaConditionWidget.QuerySelector(ChildContentSelector);
			IElement resultElement = document.CreateElement("div");  // we may need to let the user select between div, p, and, span.
			if (contentContainer != null)
			{
				foreach (IElement child in contentContainer.Children)
					resultElement.AppendElement((IElement)child.Clone());
			}
			else
			{
				this.Owner.ErrorHandler.Report(this, elizaConditionWidget, document, new ErrorDetails(this.SourceName(), ErrorMessageMissingContent), errors);
				throw new StopProcessingException();

			}
			return resultElement;
		}

		public virtual void ReplaceContentOnError(IElement element, IHtmlDocument document, IErrorDetails errorDetails)
		{
			StringBuilder sb = new StringBuilder();
			IElement title = element.QuerySelector(ChildHeaderSelector);
			if (title != null)
			{
				sb.Append("<span class='conditionRule'>");
				sb.Append(title.InnerHtml);
				sb.Append("</span><br />");
			}
			sb.Append($"<span class='errorMessage'>Error found:{errorDetails.ErrorMessage}</span>");

			element.InnerHtml = sb.ToString();
		}


		/// <summary>
		/// A name to insert into ErrorDetails.Source.
		/// </summary>
		/// <returns></returns>
		public virtual string SourceName()
		{
			return "Eliza Conditions";
		}

		class StopProcessingException : Exception { }
	}
}
