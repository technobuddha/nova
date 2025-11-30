using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Explores an AngleSharp based tree of HTML elements, looking for something specific.
	/// Many CKEditor plugins will have a class here.
	/// Its functions should be the general tools we want available for exploration.
	/// Expect that list to grow.
	/// </summary>
	public interface IHtmlExplorer
	{
		/// <summary>
		/// Looks through elements to add any Definition names found into foundNames.
		/// </summary>
		/// <param name="rootElement">The root element to search and modify.</param>
		/// <param name="document">The document. Use its CreateXYZ methods.</param>
		/// <param name="foundNames">Destination for any names found.</param>
		void ScanDefinitions(IElement rootElement, IHtmlDocument document, UniqueDefinitionNames foundNames);

		/// <summary>
		/// Returns all elements found to match the selector
		/// </summary>
		/// <param name="rootElement"></param>
		/// <returns></returns>
		IHtmlCollection<IElement> FindAll(IElement rootElement);
	}
}
