using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.NovaHtmlPreparation.HtmlExplorers
{
	/// <summary>
	/// Abstract implementation of IHtmlExplorer that knows how to find all supported elements.
	/// </summary>
	public abstract class BaseHtmlExplorer : IHtmlExplorer
	{

		/// <summary>
		/// A selector compatible with IElement.QueryAllElements
		/// </summary>
		/// <returns></returns>
		protected abstract string Selector();

		/// <summary>
		/// Returns all elements found to match the selector
		/// </summary>
		/// <param name="rootElement"></param>
		/// <returns></returns>
		public IHtmlCollection<IElement> FindAll(IElement rootElement)
		{
			return rootElement.QuerySelectorAll(this.Selector());
		}

		/// <summary>
		/// Subclasses return true to determine if their ScanDefinitions function is useful or not.
		/// </summary>
		/// <returns></returns>
		protected abstract bool HasDefinitions();
		
		/// <summary>
		/// Finds all elements and returns any definition names they contain.
		/// </summary>
		/// <remarks>
		/// <para>Don't need to call if HasDefinitions returned false.</para>
		/// </remarks>
		/// <param name="rootElement"></param>
		/// <param name="document"></param>
		/// <param name="foundNames"></param>
		public virtual void ScanDefinitions(IElement rootElement, IHtmlDocument document, UniqueDefinitionNames foundNames)
		{
			FindAll(rootElement).ToList().ForEach(el =>
			{
				ScanDefinitionInElement(el, foundNames);
			});

		}

		/// <summary>
		/// Finds all definition names in the single element passed in.
		/// Base class does nothing.
		/// </summary>
		protected virtual void ScanDefinitionInElement(IElement elementToExplore, UniqueDefinitionNames foundNames)
		{
			
		}
	}
}
