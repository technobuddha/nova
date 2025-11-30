using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Conditions
{
	[TestClass]
	public class ConditionDateIntervalExpressionEvaluateDateElementsIsDayWithoutYearTests
	{
// --- DateElements = DATEWITHOUTYEAR -------------------------------------


// --- OPERATOR = DATEINTERVALIS ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_NoMatch3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/03/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_NoMatch3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_NoMatch3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/03/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_10_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_10_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_10_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_10_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/11/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_10_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/10/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_10_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/12/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/11/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/10/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch4()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/12/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// --- OPERATOR = DATEINTERVALISWITHIN ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_NoMatch3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/03/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/03/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_Match3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/03/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/11/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_NoMatch3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/10/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/11/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/12/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/10/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_NoMatch3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}



		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_NoMatch()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/11/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_NoMatch2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/12/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match3()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match4()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/10/2000";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

// --- YEAR DIFFERENCES ---------------------------------------

// --- BEFORE ---
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeTrue_NotLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2001";
			const string rightOperatorValue = "01/02/2002";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/1999";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOverYearBorderTrue_NoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/2001";
			const string rightOperatorValue = "01/01/2002";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOverYearBorderTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/1999";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOverYearBorderTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/2000";
			const string rightOperatorValue = "01/01/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Feb28to29_IntoLeapYear()
		{
			const string	leftOperatorDefinitionName		= "LeftOperatorName";
			const string	rightOperatorDefinitionName		= "RightOperatorName";
			const string	leftOperatorValue				= "02/28/2015";
			const string	rightOperatorValue				= "02/29/2016";
			const int		numberOfDays					= 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName,  leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Feb28toMar1_NonLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "02/28/2015";
			const string rightOperatorValue = "03/01/2015";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Feb28toMar1_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "02/28/2015";
			const string rightOperatorValue = "03/01/3016";
			const int numberOfDays = 2;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

// --- AFTER ----------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayAfterTrue_NotLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2001";
			const string rightOperatorValue = "01/01/2002";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayAfterTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/1999";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayAfterTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayAfterOverYearBorderTrue_NoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2002";
			const string rightOperatorValue = "12/31/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayAfterOverYearBorderTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "12/31/1999";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayAfterOverYearBorderTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2001";
			const string rightOperatorValue = "12/31/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is364DayAfterTrue_NotLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2001";
			const string rightOperatorValue = "01/02/2001";
			const int numberOfDays = 364;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is365DayAfterTrue_LeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 365;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is365DayAfterTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/1999";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 365;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is364DayAfterTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/2000";
			const string rightOperatorValue = "01/01/2001";
			const int numberOfDays = 364;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

// --- BEFOREORAFTER ---
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterTrue_NotLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2001";
			const string rightOperatorValue = "01/02/2002";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/1999";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterOverYearBorderTrue_NoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/2001";
			const string rightOperatorValue = "01/01/2002";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterOverYearBorderTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/1999";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterOverYearBorderTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/2000";
			const string rightOperatorValue = "01/01/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterTrue_NotLeapYear2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2001";
			const string rightOperatorValue = "01/01/2002";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterTrue_IntoLeapYear2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/1999";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterTrue_OutOfLeapYear2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/02/2000";
			const string rightOperatorValue = "01/01/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterOverYearBorderTrue_NoLeapYear2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2002";
			const string rightOperatorValue = "12/31/2001";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterOverYearBorderTrue_IntoLeapYear2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "12/31/1999";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is1DayBeforeOrAfterOverYearBorderTrue_OutOfLeapYear2()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2001";
			const string rightOperatorValue = "12/31/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is364DayBeforeOrAfterTrue_NotLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2001";
			const string rightOperatorValue = "01/02/2001";
			const int numberOfDays = 364;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is365DayBeforeOrAfterTrue_LeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "01/01/2000";
			const string rightOperatorValue = "01/02/2000";
			const int numberOfDays = 365;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is365DayBeforeOrAfterTrue_IntoLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/1999";
			const string rightOperatorValue = "01/01/2000";
			const int numberOfDays = 365;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression_DateWithoutYear") TestCategory("Condition.Evaluate")]
		public void Is364DayBeforeOrAfterTrue_OutOfLeapYear()
		{
			const string leftOperatorDefinitionName = "LeftOperatorName";
			const string rightOperatorDefinitionName = "RightOperatorName";
			const string leftOperatorValue = "12/31/2000";
			const string rightOperatorValue = "01/01/2001";
			const int numberOfDays = 364;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(leftOperatorDefinitionName, leftOperatorValue));
			app.SetDefinition(new Constant(rightOperatorDefinitionName, rightOperatorValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(leftOperatorDefinitionName, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, rightOperatorDefinitionName);
			testItem.DateElements = ConditionIntervalDateElements.DATEWITHOUTYEAR;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

	}
}
