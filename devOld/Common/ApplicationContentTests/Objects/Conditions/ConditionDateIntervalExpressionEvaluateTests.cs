using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Conditions
{
	[TestClass]
	public class ConditionDateIntervalExpressionEvaluateTests
	{
// --- DateElements = DATE -------------------------------------


// --- OPERATOR = DATEINTERVALIS ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable	= "Constant2";
			const string constantValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_1_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_Match()
		{
			const string	conditionVariable	= "Constant";
			const string	conditionValue		= "01/02/2000";
			const string	constantVariable	= "Constant2";
			const string	constantValue		= "01/01/2000";
			const int		numberOfDays		= 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_NoMatch()
		{
			const string	conditionVariable	= "Constant1";
			const string	conditionValue		= "01/03/2000";
			const string	constantVariable	= "Constant2";
			const string	constantValue		= "01/01/2000";
			const int		numberOfDays		= 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_NoMatch2()
		{
			const string	conditionVariable	= "Constant";
			const string	conditionValue		= "01/01/2000";
			const string	constantVariable		= "Constant2";
			const string	constantValue		= "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_1_NoMatch3()
		{
			const string	conditionVariable	= "Constant";
			const string	conditionValue		= "01/01/2000";
			const string	constantVariable	= "Constant2";
			const string	constantValue		= "01/02/2000";
			const int		numberOfDays		= 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_Match()
		{
			const string conditionVariable = "Constant";
			const string consitionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, consitionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_1_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/03/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFORE_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_10_Match()
		{
			const string	conditionVariable	= "Constant";
			const string	conditionValue		= "01/11/2000";
			const string	constantVariable	= "Constant2";
			const string	constantValue		= "01/01/2000";
			const int		numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_10_NoMatch()
		{
			const string	conditionVariable	= "Constant";
			const string	conditionValue		= "01/10/2000";
			const string	constantVariable	= "Constant2";
			const string	constantValue		= "01/01/2000";
			const int		numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_AFTER_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/12/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/11/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/10/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALIS_BEFOREORAFTER_10_NoMatch4()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/12/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// --- OPERATOR = DATEINTERVALISATLEAST ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_1_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_1_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_1_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_1_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/03/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_1_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_1_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/03/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_1_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_1_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_1_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_1_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_1_Match3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_1_Match4()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/03/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_10_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFORE_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/11/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/11/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_10_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/12/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/10/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_AFTER_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_10_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_10_Match3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/11/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_10_Match4()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/12/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISATLEAST_BEFOREORAFTER_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/10/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISATLEAST, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


// --- OPERATOR = DATEINTERVALISWITHIN ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_1_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/03/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/03/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_1_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/02/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/02/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_Match3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/03/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_1_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/03/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 1;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/11/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFORE_10_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/10/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFORE, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/11/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/12/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/10/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_AFTER_10_NoMatch3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.AFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}



		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/11/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/12/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/11/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/12/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match3()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/01/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/10/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateIntervalExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEINTERVALISWITHIN_BEFOREORAFTER_10_Match4()
		{
			const string conditionVariable = "Constant";
			const string conditionValue = "01/10/2000";
			const string constantVariable = "Constant2";
			const string constantValue = "01/01/2000";
			const int numberOfDays = 10;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, conditionValue));
			app.SetDefinition(new Constant(constantVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(conditionVariable, ConditionOperator.DATEINTERVALISWITHIN, ConditionDateRelationOperator.BEFOREORAFTER, numberOfDays, constantVariable);
			testItem.DateElements = ConditionIntervalDateElements.DATE;
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

	}
}
