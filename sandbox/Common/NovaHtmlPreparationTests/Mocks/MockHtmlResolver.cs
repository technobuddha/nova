using Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using Eliza.Nova.Common.NovaHtmlPreparation;

namespace Eliza.Nova.Common.NovaHtmlPreparationTests.Mocks
{
	public class MockHtmlResolver : BaseHtmlResolver
	{
		public const string ErrorDetailsSource = "MockHtmlResolver";
		public const string ErrorDetailsMessage = "Error Message";
		public const string DefaultSelectorClass = "selector";
		public const string ClassAddedOnKeep = "addedClass";
		public const string ReplacementInnerHtml = "Replacement";
		public const string ReplacementTag = "span";
		public const string ErrorInnerHtmlReplacement = "Replaced";

		public enum ResolveElementMode
		{
			Keep,
			Replace,
			Delete,
			Error
		}
		public string SelectorClass { get; set; } = DefaultSelectorClass;

		public ResolveElementMode Mode { get; set; } = ResolveElementMode.Keep;

		protected override IElement ResolveElement(IElement elementToResolve, IHtmlDocument document, IList<IErrorDetails> errors)
		{
			switch (this.Mode)
			{
				case ResolveElementMode.Keep:
					elementToResolve.ClassList.Add(ClassAddedOnKeep);
					return elementToResolve;
				case ResolveElementMode.Replace:
					IElement newElement = document.CreateElement(ReplacementTag);
					newElement.InnerHtml = ReplacementInnerHtml;
					return newElement;
				case ResolveElementMode.Delete:
					return null;
				case ResolveElementMode.Error:
					this.Owner.ErrorHandler.Report(this, elementToResolve, document, new ErrorDetails(ErrorDetailsSource, ErrorDetailsMessage), errors);
					return elementToResolve;
			}
			throw new Exception();
		}


		public override void ReplaceContentOnError(IElement element, IHtmlDocument document, IErrorDetails errorDetails)
		{
			element.TextContent = ErrorInnerHtmlReplacement;
		}

		public override string SourceName()
		{
			return "MockHtmlResolver";
		}

		protected override string Selector()
		{
			return "." + this.SelectorClass;
		}
	}
}
