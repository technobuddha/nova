using AngleSharp.Dom.Html;
using AngleSharp.Parser.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.NovaHtmlPreparation;
using Eliza.Nova.Common.NovaHtmlPreparation.ErrorHandlers;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.NovaHtmlPreparationTests.Mocks;
using System;
using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.NovaHtmlPreparationTests
{
	/// <summary>
	/// These tests use MockHtmlResolver, a simple implementation of BaseHtmlResolver.
	/// </summary>
	[TestClass]
	public class BaseHtmlResolverTests
	{
		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NothingToResolve_KeepMode()
		{
			string htmlContent = "<span>Hi there</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application			= new CompleteApplication(),
				DefinitionResolver	= new DefinitionResolver(completeApplication.Application),
				ErrorHandler		= new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Keep,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(htmlContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NothingToResolve_ReplaceMode()
		{
			string htmlContent = "<span>Hi there</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Replace,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(htmlContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NothingToResolve_DeleteMode()
		{
			string htmlContent = "<span>Hi there</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Delete,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(htmlContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NothingToResolve_ErrorMode()
		{
			string htmlContent = "<span>Hi there</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(htmlContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void OneItemInInnerHtmlToResolve_KeepMode()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original</span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {MockHtmlResolver.ClassAddedOnKeep}\">Original</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Keep,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void OneItemInInnerHtmlToResolve_ReplaceMode()
		{
			string htmlContent = $"<span><div class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original</div></span>";
			string expectedContent = $"<span><{MockHtmlResolver.ReplacementTag}>{MockHtmlResolver.ReplacementInnerHtml}</{MockHtmlResolver.ReplacementTag}></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Replace,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void OneItemInInnerHtmlToResolve_DeleteMode()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original</span></span>";
			string expectedContent = $"<span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Delete,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void OneItemInInnerHtmlToResolve_ErrorModeWithThrowExceptionErrorHandler()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			try
			{
				testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
				Assert.Fail("Expected an exception");
			}
			catch (ErrorDetailsException)
			{
				// success
			}
			catch (Exception)
			{
				Assert.Fail("Unexpected exception");
			}

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void OneItemInInnerHtmlToResolve_ErrorModeWithReplaceContentErrorHandler()
		{
			const string idForError = "abc";
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original</span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"{idForError}\" title=\"Error Message\">{MockHtmlResolver.ErrorInnerHtmlReplacement}</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ReplaceContentErrorHandler()
				{
					IdGenerator =()=> idForError
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(1, errors.Count);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual(idForError, errors[0].Data["id"]);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void OneItemInInnerHtmlToResolve_ErrorModeWithRetainContentErrorHandler()
		{
			const string idForError = "abc";
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original</span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"{idForError}\">Original</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new RetainContentErrorHandler()
				{
					IdGenerator =()=> idForError
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(1, errors.Count);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual(idForError, errors[0].Data["id"]);

		}

// --- two items

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve_KeepMode()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1</span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {MockHtmlResolver.ClassAddedOnKeep}\">Original1</span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {MockHtmlResolver.ClassAddedOnKeep}\">Original2</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Keep,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve_ReplaceMode()
		{
			string htmlContent = $"<span><div class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1</div><div class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</div></span>";
			string expectedContent = $"<span><{MockHtmlResolver.ReplacementTag}>{MockHtmlResolver.ReplacementInnerHtml}</{MockHtmlResolver.ReplacementTag}><{MockHtmlResolver.ReplacementTag}>{MockHtmlResolver.ReplacementInnerHtml}</{MockHtmlResolver.ReplacementTag}></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Replace,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve_DeleteMode()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1</span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span>";
			string expectedContent = $"<span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Delete,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve_ErrorModeWithThrowExceptionErrorHandler()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1</span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			try
			{
				testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
				Assert.Fail("Expected an exception");
			}
			catch (ErrorDetailsException)
			{
				// success
			}
			catch (Exception)
			{
				Assert.Fail("Unexpected exception");
			}

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve_ErrorModeWithReplaceContentErrorHandler()
		{
			int idcounter = 1;
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1</span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"1\" title=\"Error Message\">{MockHtmlResolver.ErrorInnerHtmlReplacement}</span>" +
				$"<span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"2\" title=\"Error Message\">{MockHtmlResolver.ErrorInnerHtmlReplacement}</span>" +
				"</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ReplaceContentErrorHandler()
				{
					IdGenerator =()=> (idcounter++).ToString()
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(2, errors.Count);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual("1", errors[0].Data["id"]);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[1].ErrorMessage);
			Assert.AreEqual("2", errors[1].Data["id"]);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve_ErrorModeWithRetainContentErrorHandler()
		{
			int idcounter = 1;
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1</span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"1\">Original1</span>" + 
				$"<span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"2\">Original2</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new RetainContentErrorHandler()
				{
					IdGenerator = () => (idcounter++).ToString()
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(2, errors.Count);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual("1", errors[0].Data["id"]);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[1].ErrorMessage);
			Assert.AreEqual("2", errors[1].Data["id"]);

		}

// -- nested items -------------------


		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NestedItemsInInnerHtmlToResolve_KeepMode()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1<span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {MockHtmlResolver.ClassAddedOnKeep}\">Original1<span class=\"{MockHtmlResolver.DefaultSelectorClass} {MockHtmlResolver.ClassAddedOnKeep}\">Original2</span></span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Keep,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NestedItemsInInnerHtmlToResolve_ReplaceMode()
		{
			string htmlContent = $"<span><div class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1<div class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</div></div></span>";
			string expectedContent = $"<span><{MockHtmlResolver.ReplacementTag}>{MockHtmlResolver.ReplacementInnerHtml}</{MockHtmlResolver.ReplacementTag}></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Replace,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NestedItemsInInnerHtmlToResolve_DeleteMode()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1<span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span></span>";
			string expectedContent = $"<span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Delete,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NestedItemsInInnerHtmlToResolve_ErrorModeWithThrowExceptionErrorHandler()
		{
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1<span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			try
			{
				testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
				Assert.Fail("Expected an exception");
			}
			catch (ErrorDetailsException)
			{
				// success
			}
			catch (Exception)
			{
				Assert.Fail("Unexpected exception");
			}

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NestedItemsInInnerHtmlToResolve_ErrorModeWithReplaceContentErrorHandler()
		{
			int idcounter = 1;
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1<span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"1\" title=\"Error Message\">{MockHtmlResolver.ErrorInnerHtmlReplacement}" +
				"</span>" +
				"</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ReplaceContentErrorHandler()
				{
					IdGenerator =()=> (idcounter++).ToString()
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(1, errors.Count);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual("1", errors[0].Data["id"]);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NestedItemsInInnerHtmlToResolve_ErrorModeWithRetainContentErrorHandler()
		{
			int idcounter = 1;
			string htmlContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original1<span class=\"{MockHtmlResolver.DefaultSelectorClass}\">Original2</span></span></span>";
			string expectedContent = $"<span><span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"1\">Original1" +
				$"<span class=\"{MockHtmlResolver.DefaultSelectorClass} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"2\">Original2</span>" +
				"</span>" + 
				"</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new RetainContentErrorHandler()
				{
					IdGenerator = () => (idcounter++).ToString()
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			MockHtmlResolver testItem = new MockHtmlResolver()
			{
				Owner = htmlGenerator,
				Mode = MockHtmlResolver.ResolveElementMode.Error,
				SelectorClass = MockHtmlResolver.DefaultSelectorClass
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(2, errors.Count);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual("1", errors[0].Data["id"]);
			Assert.AreEqual(MockHtmlResolver.ErrorDetailsMessage, errors[1].ErrorMessage);
			Assert.AreEqual("2", errors[1].Data["id"]);

		}


	}
}
