using System;
using System.Collections.Generic;
using System.Linq;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers
{
	/// <summary>
	/// Abstract implementation of IHtmlResolver that knows how to find all supported elements.
	/// </summary>
	public abstract class BaseHtmlResolver : IHtmlResolver
	{
		public const string ErrorDataKeyDefinitionName = "DefinitionName";
		public const string ErrorDataKeyFunctions = "Functions on Definition";

		/// <summary>
		/// The HtmlGenerator that owns this. It contains CompleteApplication, IErrorHandler and IDefinitionValueResolver info.
		/// </summary>
		public IHtmlGenerator Owner { get; set; }

		/// <summary>
		/// Looks through elements to find items that it supports and modifies them if needed.
		/// </summary>
		/// <param name="rootElement">The root element to search and modify.</param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errors">Any errors found need to be added here.</param>
		public virtual void Resolve(IElement rootElement, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			// Each elementToResolve will get marked with the class 'processed' once finished.
			// That will exclude it from being retrieved again.
			IElement elementToResolve = null;
			while ((elementToResolve = this.GetFirstSupportedElement(rootElement)) != null)
			{
				IElement resultElement = ResolveElement(elementToResolve, document, errors);
				if (resultElement == null)
				{
					elementToResolve.Remove();
				}
				else if (elementToResolve != resultElement)
				{
					elementToResolve.Replace(resultElement);
				}
				if (resultElement != null)
					resultElement.ClassList.Add("processed");
			}

			rootElement.QuerySelectorAll(".processed").ToList().ForEach(el =>
			{
				el.ClassList.Remove("processed");
				if (el.ClassList.Length == 0)
					el.RemoveAttribute("class");	// AngleSharp keeps an empty class attribute around if ClassList is empty...
			});
		}

		/// <summary>
		/// Returns the first element that matches the selector but does not have the class 'processed'.
		/// </summary>
		/// <param name="rootElement"></param>
		/// <returns></returns>
		protected virtual IElement GetFirstSupportedElement(IElement rootElement)
		{
			return rootElement.QuerySelector(this.Selector()+":not(.processed)");
		}

		/// <summary>
		/// A selector compatible with IElement.QueryAllElements
		/// </summary>
		/// <returns></returns>
		protected abstract string Selector();

		/// <summary>
		/// Resolves elementToResolve.
		/// </summary>
		/// <remarks>
		/// <para>The following actions are supported:</para>
		/// <para>* Keep the current element. Return elementToResolve.</para>
		/// <para>* Keep the current element but modify its attributes and/or inner content. Return elementToResolve.</para>
		/// <para>* Replace the current element. Return a new instance of the element. The original element will be deleted
		/// and the new instance will appear in its place.</para>
		/// <para>* Delete the current element. Return null. The original element will be deleted.</para>
		/// </remarks>
		/// <param name="elementToResolve"></param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errors">Needed by errorHandler</param>
		/// <returns>The same element; a replacement element; or null to indicate to delete it.</returns>
		protected abstract IElement ResolveElement(IElement elementToResolve, IHtmlDocument document, IList<IErrorDetails> errors);

		/// <summary>
		/// Called by some error handles to let the html resolver replace the content of the element
		/// with something specific to the HtmlResolver. This replacement can be a full removal of content,
		/// or be something to show the user.
		/// </summary>
		/// <param name="element"></param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="errorDetails"></param>
		public virtual void ReplaceContentOnError(IElement element, IHtmlDocument document, IErrorDetails errorDetails)
		{
			element.InnerHtml = $"<span>Error found:{errorDetails.ErrorMessage}</span>";
		}

		/// <summary>
		/// A name to insert into ErrorDetails.Source.
		/// </summary>
		/// <returns></returns>
		public abstract string SourceName();

		/// <summary>
		/// Resolves a definition name. If there is an error, the ErrorHandler is used.
		/// </summary>
		/// <param name="elementToResolve">The element containing the Definition. It does not have to be the outer HTML tag of 
		/// this htmlresolver. </param>
		/// <param name="document"></param>
		/// <param name="definitionName"></param>
		/// <param name="errors"></param>
		/// <param name="resolveValue">If the value was resolved, this is it.</param>
		/// <param name="functions"></param>
		/// <returns>True indicates the value was resolved.</returns>
		protected bool TryResolveDefinitionName(IElement elementToResolve, IHtmlDocument document, 
			string definitionName, List<Function> functions, IList<IErrorDetails> errors, out string resolveValue)
		{
			try
			{
				resolveValue = this.Owner.DefinitionResolver.Display(definitionName, functions);
				return true;
			}
			catch (Exception ex)
			{
				IErrorDetails errorDetails = new ErrorDetails(this.SourceName(), ex.Message);
				errorDetails.Data.Add(ErrorDataKeyDefinitionName, definitionName);
				this.Owner.ErrorHandler.Report(this, elementToResolve, document, errorDetails, errors);

				resolveValue = null;
				return false;
			}
		}
	}
}
