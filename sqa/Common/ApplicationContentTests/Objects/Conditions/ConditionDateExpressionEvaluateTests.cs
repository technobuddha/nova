using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Conditions
{
	[TestClass]
	public class ConditionDateExpressionEvaluateTests
	{
// --- DateElements = DATE -------------------------------------


// --- OPERATOR = DATEON ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEON_ValueSourceTEXT_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEON_ValueSourceTEXT_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEON_ValueSourceDEFINITION_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEON_ValueSourceDEFINITION_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		/// <summary>
		/// Definition SystemDate will have both date and time elements.
		/// Time should be ignored.
		/// </summary>
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void DateAndTimeCombined_OperatorDATEON_ValueSourceDEFINITION_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000 01:59:59";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

// --- OPERATOR = DATENOTON ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATENOTON_ValueSourceTEXT_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATENOTON, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATENOTON_ValueSourceTEXT_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATENOTON, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATENOTON_ValueSourceDEFINITION_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATENOTON, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATENOTON_ValueSourceDEFINITION_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATENOTON, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// --- OPERATOR = DATEBEFORE ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEBEFORE_ValueSourceTEXT_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEBEFORE, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEBEFORE_ValueSourceTEXT_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEBEFORE, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEBEFORE_ValueSourceTEXT_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEBEFORE, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEBEFORE_ValueSourceDEFINITION_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEBEFORE, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEBEFORE_ValueSourceDEFINITION_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEBEFORE, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEBEFORE_ValueSourceDEFINITION_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEBEFORE, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}


// --- OPERATOR = DATEONORBEFORE ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORBEFORE_ValueSourceTEXT_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORBEFORE, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORBEFORE_ValueSourceTEXT_Match2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORBEFORE, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORBEFORE_ValueSourceTEXT_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORBEFORE, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORBEFORE_ValueSourceDEFINITION_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORBEFORE, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORBEFORE_ValueSourceDEFINITION_Match2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORBEFORE, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORBEFORE_ValueSourceDEFINITION_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORBEFORE, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// --- OPERATOR = DATEAFTER ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEAFTER_ValueSourceTEXT_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEAFTER, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEAFTER_ValueSourceTEXT_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEAFTER, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEAFTER_ValueSourceTEXT_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEAFTER, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEAFTER_ValueSourceDEFINITION_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEAFTER, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEAFTER_ValueSourceDEFINITION_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEAFTER, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEAFTER_ValueSourceDEFINITION_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEAFTER, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// --- OPERATOR = DATEONORAFTER ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORAFTER_ValueSourceTEXT_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORAFTER, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORAFTER_ValueSourceTEXT_Match2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORAFTER, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORAFTER_ValueSourceTEXT_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORAFTER, conditionValue, ConditionDateValueSource.TEXT);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORAFTER_ValueSourceDEFINITION_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/02/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORAFTER, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORAFTER_ValueSourceDEFINITION_Match2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORAFTER, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		public void OperatorDATEONORAFTER_ValueSourceDEFINITION_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string condition2Variable = "Constant2";
			const string constant2Value = "01/02/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEONORAFTER, condition2Variable, ConditionDateValueSource.DEFINITION);
			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// --- INVALID INPUTS ------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_MonthOutOfRangeInVariable_ValueSourceTEXT()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "13/01/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, conditionValue, ConditionDateValueSource.TEXT);
			testItem.Evaluate(resolver);

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_DayOutOfRangeInValue_ValueSourceTEXT()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/32/2000";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, conditionValue, ConditionDateValueSource.TEXT);
			testItem.Evaluate(resolver);

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_NonDateInVariable_ValueSourceTEXT()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "ABC";
			const string conditionValue = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, conditionValue, ConditionDateValueSource.TEXT);
			testItem.Evaluate(resolver);

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_NonDateInValue_ValueSourceTEXT()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "01/01/2000";
			const string conditionValue = "ABC";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, conditionValue, ConditionDateValueSource.TEXT);
			testItem.Evaluate(resolver);

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_MonthOutOfRangeInValue_ValueSourceDEFINITION()
		{
			const string conditionVariable = "Constant";
			const string condition2Variable = "Constant2";
			const string constantValue = "01/01/2000";
			const string constant2Value = "13/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			testItem.Evaluate(resolver);

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_DayOutOfRangeInValue_ValueSourceDEFINITION()
		{
			const string conditionVariable = "Constant";
			const string condition2Variable = "Constant2";
			const string constantValue = "01/01/2000";
			const string constant2Value = "01/32/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			testItem.Evaluate(resolver);

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_NonDateInVariable_ValueSourceDEFINITION()
		{
			const string conditionVariable = "Constant";
			const string condition2Variable = "Constant2";
			const string constantValue = "ABC";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			testItem.Evaluate(resolver);

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_NonDateInValue_ValueSourceDEFINITION()
		{
			const string conditionVariable = "Constant";
			const string condition2Variable = "Constant2";
			const string constantValue = "01/01/2000";
			const string constant2Value = "ABC";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			testItem.Evaluate(resolver);

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_EmptyStringInVariable_ValueSourceDEFINITION()
		{
			const string conditionVariable = "Constant";
			const string condition2Variable = "Constant2";
			const string constantValue = "";
			const string constant2Value = "01/01/2000";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			testItem.Evaluate(resolver);

		}
		[TestMethod TestCategory("Objects") TestCategory("ConditionDateExpression") TestCategory("Condition.Evaluate")]
		[ExpectedException(typeof(FormatException))]
		public void InvalidInput_EmptyStringInValue_ValueSourceDEFINITION()
		{
			const string conditionVariable = "Constant";
			const string condition2Variable = "Constant2";
			const string constantValue = "01/01/2000";
			const string constant2Value = "";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));
			app.SetDefinition(new Constant(condition2Variable, constant2Value));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionDateExpression testItem = new ConditionDateExpression(conditionVariable, ConditionDateElements.DATE, ConditionOperator.DATEON, condition2Variable, ConditionDateValueSource.DEFINITION);
			testItem.Evaluate(resolver);

		}
	}
}
