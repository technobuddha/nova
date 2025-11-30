using System;
using System.Collections.Generic;
using AngleSharp.Dom.Html;
using AngleSharp.Parser.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.NovaHtmlPreparation;
using Eliza.Nova.Common.NovaHtmlPreparation.ErrorHandlers;
using Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.NovaHtmlPreparationTests.Mocks;

namespace Eliza.Nova.Common.NovaHtmlPreparationTests.HtmlResolvers
{
	/// <summary>
	/// These tests use ElizaDefinitionHtmlResolver, a simple implementation of BaseHtmlResolver.
	/// </summary>
	[TestClass]
	public class ElizaDefinitionHtmlResolverTests
	{
		const string ConstantDefinitionName1 = "Constant1";
		const string ConstantDefinitionName2 = "Constant2";
		const string ConstantDefinitionValue1 = "Value1";
		const string ConstantDefinitionValue2 = "Value2";

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NothingToResolve()
		{
			string htmlContent = "<span>Hi there</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaDefinitionHtmlResolver testItem = new ElizaDefinitionHtmlResolver()
			{
				Owner = htmlGenerator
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
		public void OneItemToResolve()
		{
			string htmlContent = $"<span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">{ConstantDefinitionName1}</span></span>";
			string expectedContent = $"<span><span>{ConstantDefinitionValue1}</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaDefinitionHtmlResolver testItem = new ElizaDefinitionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

// --- two items

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve()
		{
			string htmlContent = $"<span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">{ConstantDefinitionName1}</span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">{ConstantDefinitionName2}</span></span>";
			string expectedContent = $"<span><span>{ConstantDefinitionValue1}</span><span>{ConstantDefinitionValue2}</span></span>";
			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaDefinitionHtmlResolver testItem = new ElizaDefinitionHtmlResolver()
			{
				Owner = htmlGenerator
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
			string htmlContent = $"<span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">UNKNOWN1</span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">UNKNOWN2</span></span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaDefinitionHtmlResolver testItem = new ElizaDefinitionHtmlResolver()
			{
				Owner = htmlGenerator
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
			string htmlContent = $"<span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">UNKNOWN1</span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">UNKNOWN2</span></span>";
			string expectedContent = $"<span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"1\" title=\"Definition 'UNKNOWN1' does not exist.\">UNKNOWN1</span>" +
				$"<span class=\"{ElizaDefinitionHtmlResolver.MainClassName} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"2\" title=\"Definition 'UNKNOWN2' does not exist.\">UNKNOWN2</span>" +
				"</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ReplaceContentErrorHandler()
				{
					IdGenerator = ()=> (idcounter++).ToString()
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaDefinitionHtmlResolver testItem = new ElizaDefinitionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(2, errors.Count);
//			Assert.AreEqual(ElizaDefinitionHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual("1", errors[0].Data["id"]);
//			Assert.AreEqual(ElizaDefinitionHtmlResolver.ErrorDetailsMessage, errors[1].ErrorMessage);
			Assert.AreEqual("2", errors[1].Data["id"]);

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoItemsInInnerHtmlToResolve_ErrorModeWithRetainContentErrorHandler()
		{
			int idcounter = 1;
			string htmlContent = $"<span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">UNKNOWN1</span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">UNKNOWN2</span></span>";
			string expectedContent = $"<span><span class=\"{ElizaDefinitionHtmlResolver.MainClassName} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"1\">UNKNOWN1</span>" +
				$"<span class=\"{ElizaDefinitionHtmlResolver.MainClassName} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" " +
				$"id=\"2\">UNKNOWN2</span>" +
				"</span>";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = new CompleteApplication(),
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new RetainContentErrorHandler()
				{
					IdGenerator = ()=> (idcounter++).ToString()
				}
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaDefinitionHtmlResolver testItem = new ElizaDefinitionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(2, errors.Count);
//			Assert.AreEqual(ElizaDefinitionHtmlResolver.ErrorDetailsMessage, errors[0].ErrorMessage);
			Assert.AreEqual("1", errors[0].Data["id"]);
//			Assert.AreEqual(ElizaDefinitionHtmlResolver.ErrorDetailsMessage, errors[1].ErrorMessage);
			Assert.AreEqual("2", errors[1].Data["id"]);

		}

// -- nested items -------------------
// ElizaDefinition does not support nested items


	}
}
