using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Conditions
{
	[TestClass]
	public class ConditionExpressionEvaluateTests
	{
		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorIS_CompareText_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "VALUE";
			const string conditionValue = "VALUE";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.IS, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorIS_CompareText_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "VALUE1";
			const string conditionValue = "VALUE2";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.IS, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorIS_CompareInteger_Match()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.IS, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorIS_CompareInteger_NoMatch()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 200;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.IS, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorIS_CompareDouble_Match()
		{
			const string	conditionVariable	= "Constant";
			const string	constantValue		= "100.5";
			const string	conditionValue		= "100.5";
			var app			= new SpeechApplication();
			var resolver	= new DefinitionResolver(app);
			var	testItem	= new ConditionExpression(conditionVariable, ConditionOperator.IS, conditionValue);

			app.SetDefinition(new Constant(conditionVariable, constantValue));

			Assert.IsTrue(testItem.Evaluate(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorIS_CompareDouble_NoMatch()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 200.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.IS, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

//--- operator ISNOT --------------------------------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISNOT_CompareText_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "VALUE";
			const string conditionValue = "VALUE";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISNOT, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISNOT_CompareText_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "VALUE1";
			const string conditionValue = "VALUE2";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISNOT, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISNOT_CompareInteger_Match()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISNOT, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISNOT_CompareInteger_NoMatch()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 200;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISNOT, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISNOT_CompareDouble_Match()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISNOT, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISNOT_CompareDouble_NoMatch()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 200.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISNOT, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

// ---- conditionOperator.LESSTHAN ---------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareText_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "B";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareText_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "B";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareText_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareInteger_Match()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 101;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareInteger_NoMatch()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 99;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareInteger_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareDouble_Match()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareDouble_NoMatch()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHAN_CompareDouble_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// ---- conditionOperator.LESSTHANOREQUALTO ---------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareText_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "B";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareText_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "B";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareText_Match2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareInteger_Match()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 101;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareInteger_NoMatch()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 99;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareInteger_Match2()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareDouble_Match()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareDouble_NoMatch()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorLESSTHANOREQUALTO_CompareDouble_Match2()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.LESSTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

// ---- conditionOperator.GREATERTHAN ---------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareText_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "B";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareText_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "B";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareText_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareInteger_Match()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 101;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareInteger_NoMatch()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 101;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareInteger_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareDouble_Match()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100.0;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareDouble_NoMatch()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.0;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHAN_CompareDouble_NoMatch2()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHAN, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

// ---- conditionOperator.GREATERTHANOREQUALTO ---------------------

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareText_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "B";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareText_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "B";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareText_Match2()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "A";
			const string conditionValue = "A";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareInteger_Match()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 101;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareInteger_NoMatch()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 101;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareInteger_Match2()
		{
			const string conditionVariable = "Constant";
			const int constantValue = 100;
			const int conditionValue = 100;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareDouble_Match()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100.0;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareDouble_NoMatch()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.0;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue.ToString());

			Assert.IsFalse(testItem.Evaluate(resolver));

		}


		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorGREATERTHANOREQUALTO_CompareDouble_Match2()
		{
			const string conditionVariable = "Constant";
			const double constantValue = 100.5;
			const double conditionValue = 100.5;
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue.ToString()));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.GREATERTHANOREQUALTO, conditionValue.ToString());

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorEMPTY_Match()
		{
			const string conditionVariable	= "Constant";
			const string constantValue		= "";
			Application app					= new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.EMPTY);

			Assert.IsTrue(testItem.Evaluate(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorEMPTY_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "Test";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.EMPTY);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorNOTEMPTY_Match()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "Test";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.NOTEMPTY);

			Assert.IsTrue(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorNOTEMPTY_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.NOTEMPTY);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISOPEN_Match()
		{
			const string conditionVariable = TestApplication.Schedule1Name;
			Application app = TestApplication.CreateApplication();
			TestApplication.AddSchedules(app);

			DefinitionResolver resolver = new DefinitionResolver(app);
			resolver.SetValue("System Date", new DateTime(2000, 1, 1, 11, 0, 0, 0, DateTimeKind.Utc).ToLocalTime().ToString("MM-dd-yyyy HH:mm"));

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISOPEN);

			Assert.IsTrue(testItem.Evaluate(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISCLOSED_Match()
		{
			const string conditionVariable = TestApplication.Schedule1Name;
			Application app = TestApplication.CreateApplication();
			TestApplication.AddSchedules(app);

			DefinitionResolver resolver = new DefinitionResolver(app);
			resolver.SetValue("System Date", new DateTime(2000, 1, 1,  9, 0, 0, 0, DateTimeKind.Utc).ToLocalTime().ToString("MM-dd-yyyy HH:mm"));

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISCLOSED);

			Assert.IsTrue(testItem.Evaluate(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("ConditionExpression") TestCategory("Condition.Evaluate")]
		public void OperatorISCLOSED_NoMatch()
		{
			const string conditionVariable = "Constant";
			const string constantValue = "Test";
			Application app = new SpeechApplication();
			app.SetDefinition(new Constant(conditionVariable, constantValue));

			DefinitionResolver resolver = new DefinitionResolver(app);
			resolver.SetValue("System Date", new DateTime(2000, 1, 1, 11, 0, 0, 0, DateTimeKind.Utc).ToLocalTime().ToString("MM-dd-yyyy HH:mm"));

			ConditionExpression testItem = new ConditionExpression(conditionVariable, ConditionOperator.ISCLOSED);

			Assert.IsFalse(testItem.Evaluate(resolver));

		}
	}
}
