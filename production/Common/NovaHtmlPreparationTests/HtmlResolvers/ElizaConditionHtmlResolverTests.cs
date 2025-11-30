using System;
using System.Collections.Generic;
using System.Web;
using AngleSharp.Dom.Html;
using AngleSharp.Parser.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaHtmlPreparation;
using Eliza.Nova.Common.NovaHtmlPreparation.ErrorHandlers;
using Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.NovaHtmlPreparationTests.Mocks;

namespace Eliza.Nova.Common.NovaHtmlPreparationTests.HtmlResolvers
{
	/// <summary>
	/// These tests use ElizaConditionHtmlResolver, a simple implementation of BaseHtmlResolver.
	/// </summary>
	[TestClass]
	public class ElizaConditionHtmlResolverTests
	{
		const string ConstantDefinitionName1 = "Constant1";
		const string ConstantDefinitionName2 = "Constant2";
		const string ConstantDefinitionValue1 = "Value1";
		const string ConstantDefinitionValue2 = "Value2";

		const string ExpectedContentWhenWidgetIsNotSelected = "<span></span>";

		/// <param name="condition">When null, it is an otherwise clause</param>
		/// <returns></returns>
		private string CreateHtmlContent(Condition condition, string logicGroup, string conditionContent)
		{
			string conditionAsJson = "";
			string conditionInHeader = "";
			if (condition != null)
			{
				conditionAsJson = BasicSerializer.SerializeToJson(condition, true);
				conditionInHeader = logicGroup == ElizaConditionHtmlResolver.NameWhenNotInGroup ? "IF" : "WHEN";
			}
			else
				conditionInHeader = "OTHERWISE";
			string htmlContent = "<span>" +
				$"<div class=\"{ElizaConditionHtmlResolver.MainClassName}\" {ElizaConditionHtmlResolver.LogicGroupAttributeName}=\"{logicGroup}\">" +
					$"<div class=\"{ElizaConditionHtmlResolver.ChildJsonClassName}\">" +
						conditionAsJson +
					"</div>" +
					$"<div class=\"{ElizaConditionHtmlResolver.ChildHeaderClassName}\">" +
						HttpUtility.HtmlEncode(conditionInHeader) +
					"</div>" +
					$"<div class=\"{ElizaConditionHtmlResolver.ChildContentClassName}\">" +
						conditionContent +
					"</div>" +
				"</div>" +
				"</span>";
			return htmlContent;
		}
		private string CreateExpectedContent(string conditionContent)
		{
			return  $"<span><div>{conditionContent}</div></span>";
		}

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
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void ConditionExpressionEvaluatesAsTrue()
		{
			string conditionContent = "<span>hi there</span>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent = CreateHtmlContent(condition, ElizaConditionHtmlResolver.NameWhenNotInGroup, conditionContent);
			string expectedContent = CreateExpectedContent(conditionContent);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void ConditionExpressionEvaluatesAsFalse()
		{
			string conditionContent = "<span>hi there</span>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent = CreateHtmlContent(condition, ElizaConditionHtmlResolver.NameWhenNotInGroup, conditionContent);
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void ConditionExpressionEvaluatesAsTrue_HtmlContentHasMultipleElements()
		{
			string conditionContent = "<p>hi there</p><p>What is <span>your</span> name?</p>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent = CreateHtmlContent(condition, ElizaConditionHtmlResolver.NameWhenNotInGroup, conditionContent);
			string expectedContent = CreateExpectedContent(conditionContent);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasOneCondition_EvaluatesAsTrue()
		{
			string conditionContent = "<span>hi there</span>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent = CreateHtmlContent(condition, "group10", conditionContent);
			string expectedContent = CreateExpectedContent(conditionContent);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasOneCondition_EvaluatesAsFalse()
		{
			string conditionContent = "<span>hi there</span>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent = CreateHtmlContent(condition, "group10", conditionContent);
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditions_BothEvaluatesAsTrue()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, ConstantDefinitionValue2);
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string htmlContent = htmlContent1 + htmlContent2;
			string expectedContent = CreateExpectedContent(conditionContent1) + ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditions_SecondEvaluatesAsTrue()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, ConstantDefinitionValue2);
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string htmlContent = htmlContent1 + htmlContent2;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected + CreateExpectedContent(conditionContent2);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditionsAndOtherwise_SecondEvaluatesAsTrue()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, ConstantDefinitionValue2);
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string conditionContent3 = "<span>Content3</span>";
			ConditionExpression condition3 = null;
			string htmlContent3 = CreateHtmlContent(condition3, "group10", conditionContent3);

			string htmlContent = htmlContent1 + htmlContent2 + htmlContent3;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected + CreateExpectedContent(conditionContent2) + ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditionsAndOtherwise_OtherwiseIsUsed()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, "NOMATCH");
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string conditionContent3 = "<span>Content3</span>";
			ConditionExpression condition3 = null;
			string htmlContent3 = CreateHtmlContent(condition3, "group10", conditionContent3);

			string htmlContent = htmlContent1 + htmlContent2 + htmlContent3;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected + ExpectedContentWhenWidgetIsNotSelected + CreateExpectedContent(conditionContent3);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditionsAndOtherwiseWithOtherwiseFirst_SecondConditionEvaluatesAsTrue()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, ConstantDefinitionValue2);
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string conditionContent3 = "<span>Content3</span>";
			ConditionExpression condition3 = null;
			string htmlContent3 = CreateHtmlContent(condition3, "group10", conditionContent3);

			string htmlContent = htmlContent3 + htmlContent1 + htmlContent2;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected + ExpectedContentWhenWidgetIsNotSelected + CreateExpectedContent(conditionContent2);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditionsAndOtherwiseAndOtherwiseIsFirst_OtherwiseIsUsed()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, "NOMATCH");
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string conditionContent3 = "<span>Content3</span>";
			ConditionExpression condition3 = null;
			string htmlContent3 = CreateHtmlContent(condition3, "group10", conditionContent3);

			string htmlContent = htmlContent3 + htmlContent1 + htmlContent2;
			string expectedContent = CreateExpectedContent(conditionContent3) + ExpectedContentWhenWidgetIsNotSelected + ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditionsAndTwoOtherwise_SecondConditionEvaluatesAsTrue()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, ConstantDefinitionValue2);
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string conditionContent3 = "<span>Content3</span>";
			ConditionExpression condition3 = null;
			string htmlContent3 = CreateHtmlContent(condition3, "group10", conditionContent3);

			string conditionContent4 = "<span>Content4</span>";
			ConditionExpression condition4 = null;
			string htmlContent4 = CreateHtmlContent(condition4, "group10", conditionContent4);

			string htmlContent = htmlContent1 + htmlContent2 + htmlContent3 + htmlContent4;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected + CreateExpectedContent(conditionContent2) +
				ExpectedContentWhenWidgetIsNotSelected + ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void LogicGroupHasTwoConditionsAndTwoOtherwise_OtherwiseIsUsed()
		{
			string conditionContent1 = "<span>Content1</span>";
			ConditionExpression condition1 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent1 = CreateHtmlContent(condition1, "group10", conditionContent1);

			string conditionContent2 = "<span>Content2</span>";
			ConditionExpression condition2 = new ConditionExpression(ConstantDefinitionName2, ConditionOperator.IS, "NOMATCH");
			string htmlContent2 = CreateHtmlContent(condition2, "group10", conditionContent2);

			string conditionContent3 = "<span>Content3</span>";
			ConditionExpression condition3 = null;
			string htmlContent3 = CreateHtmlContent(condition3, "group10", conditionContent3);

			string conditionContent4 = "<span>Content4</span>";
			ConditionExpression condition4 = null;
			string htmlContent4 = CreateHtmlContent(condition4, "group10", conditionContent4);

			string htmlContent = htmlContent1 + htmlContent2 + htmlContent3 + htmlContent4;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected + ExpectedContentWhenWidgetIsNotSelected + CreateExpectedContent(conditionContent3) + ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}
		// pending: error: missing json, missing content, invalid json

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void MissingJson()
		{
			string conditionContent = "<span>hi there</span>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent = CreateHtmlContent(condition, ElizaConditionHtmlResolver.NameWhenNotInGroup, conditionContent);
			string expectedContent = CreateExpectedContent(conditionContent);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);
			htmlDocument.QuerySelector("." + ElizaConditionHtmlResolver.ChildJsonClassName).Remove();

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			try
			{
				testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
				Assert.Fail("Expected an exception");
			}
			catch (ErrorDetailsException ex)
			{
				Assert.AreEqual(ElizaConditionHtmlResolver.ErrorMessageMissingJson, ex.Message);
			}
			catch (Exception)
			{
				Assert.Fail("Wrong exception class");
			}

		}

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void InvalidJson()
		{
			string conditionContent = "<span>hi there</span>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent = CreateHtmlContent(condition, ElizaConditionHtmlResolver.NameWhenNotInGroup, conditionContent);
			string expectedContent = CreateExpectedContent(conditionContent);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);
			htmlDocument.QuerySelector("." + ElizaConditionHtmlResolver.ChildJsonClassName).TextContent = "INVALID";

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			try
			{
				testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
				Assert.Fail("Expected an exception");
			}
			catch (ErrorDetailsException ex)
			{
				Assert.AreEqual(ElizaConditionHtmlResolver.ErrorMessageInvalidJson, ex.Message);
			}
			catch (Exception)
			{
				Assert.Fail("Wrong exception class");
			}

		}
		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void MissingContent()
		{
			string conditionContent = "<span>hi there</span>";
			ConditionExpression condition = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent = CreateHtmlContent(condition, ElizaConditionHtmlResolver.NameWhenNotInGroup, conditionContent);
			string expectedContent = CreateExpectedContent(conditionContent);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);
			htmlDocument.QuerySelector("." + ElizaConditionHtmlResolver.ChildContentClassName).Remove();

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			try
			{
				testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
				Assert.Fail("Expected an exception");
			}
			catch (ErrorDetailsException ex)
			{
				Assert.AreEqual(ElizaConditionHtmlResolver.ErrorMessageMissingContent, ex.Message);
			}
			catch (Exception)
			{
				Assert.Fail("Wrong exception class");
			}

		}
// --- two logic groups -------------------------

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void TwoLogicGroups_EachOneCondition_BothEvaluateAsTrue()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = htmlContent10 + htmlContent11;
			string expectedContent = CreateExpectedContent(conditionContent10) + CreateExpectedContent(conditionContent11);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void TwoLogicGroups_EachOneCondition_BothEvaluateAsTrue_WithSurroundingContent()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = "BEFORE" + htmlContent10 + "MIDDLE" + htmlContent11 + "AFTER";
			string expectedContent = "BEFORE" + CreateExpectedContent(conditionContent10) + "MIDDLE" + CreateExpectedContent(conditionContent11) + "AFTER";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void TwoLogicGroups_EachOneCondition_FirstEvaluatesAsTrue()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = htmlContent10 + htmlContent11;
			string expectedContent = CreateExpectedContent(conditionContent10) + ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void TwoLogicGroups_EachOneCondition_SecondEvaluatesAsTrue()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = htmlContent10 + htmlContent11;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected + CreateExpectedContent(conditionContent11);

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void TwoLogicGroups_EachOneCondition_BothEvaluateAsFalse_WithSurroundingContent()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = "BEFORE" + htmlContent10 + "MIDDLE" + htmlContent11 + "AFTER";
			string expectedContent = "BEFORE" + ExpectedContentWhenWidgetIsNotSelected + "MIDDLE" + ExpectedContentWhenWidgetIsNotSelected + "AFTER";

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}

// -- nested items -------------------

		[TestCategory("HtmlResolver")]
		[TestCategory("NovaHtmlPreparation Project")]
		[TestMethod]
		public void NestedWidgets_TwoLogicGroups_EachOneCondition_BothEvaluateAsTrue()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11" + htmlContent10 + "</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = htmlContent11;
			string innerexpectedContent = CreateExpectedContent(conditionContent10);
			string expectedContent = CreateExpectedContent("<span>Group11" + innerexpectedContent + "</span>");

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void NestedWidgets_TwoLogicGroups_EachOneCondition_OuterEvaluatesAsTrue()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11" + htmlContent10 + "</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = htmlContent11;
			string innerexpectedContent = ExpectedContentWhenWidgetIsNotSelected;
			string expectedContent = CreateExpectedContent("<span>Group11" + innerexpectedContent + "</span>");

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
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
		public void NestedWidgets_TwoLogicGroups_EachOneCondition_OuterEvaluatesAsFalse()
		{
			string conditionContent10 = "<span>Group10</span>";
			ConditionExpression condition10 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, ConstantDefinitionValue1);
			string htmlContent10 = CreateHtmlContent(condition10, "group10", conditionContent10);

			string conditionContent11 = "<span>Group11" + htmlContent10 + "</span>";
			ConditionExpression condition11 = new ConditionExpression(ConstantDefinitionName1, ConditionOperator.IS, "NOMATCH");
			string htmlContent11 = CreateHtmlContent(condition11, "group11", conditionContent11);

			string htmlContent = htmlContent11;
			string expectedContent = ExpectedContentWhenWidgetIsNotSelected;

			CompleteApplication completeApplication = new CompleteApplication(new EmailApplication(), new List<Module>());
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			completeApplication.Application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			MockHtmlGenerator htmlGenerator = new MockHtmlGenerator()
			{
				Application = completeApplication,
				DefinitionResolver = new DefinitionResolver(completeApplication.Application),
				ErrorHandler = new ThrowExceptionErrorHandler()
			};

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);

			ElizaConditionHtmlResolver testItem = new ElizaConditionHtmlResolver()
			{
				Owner = htmlGenerator
			};

			List<IErrorDetails> errors = new List<IErrorDetails>();

			testItem.Resolve(htmlDocument.DocumentElement, htmlDocument, errors);
			string resultContent = htmlDocument.DocumentElement.QuerySelector("body").InnerHtml;
			Assert.AreEqual(expectedContent, resultContent);
			Assert.AreEqual(0, errors.Count);

		}
	}
}
