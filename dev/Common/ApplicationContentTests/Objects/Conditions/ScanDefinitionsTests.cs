using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Conditions
{
	[TestClass]
	public class ScanDefinitionsTests
	{
		private Application GetApplication()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddUserVariables(app);
			return app;
		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionExpressionFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionExpression testItem = new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, TestApplication.UserVariable2Name);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionExpressionNotFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionExpression testItem = new ConditionExpression("UNKNOWN", ConditionOperator.IS, TestApplication.UserVariable2Name);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionExpressionEmptyVariableName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionExpression testItem = new ConditionExpression(String.Empty, ConditionOperator.IS, TestApplication.UserVariable2Name);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}
//---- DateExpressions ------------------------


		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateExpressionFoundWhenValueSourceIsDefinition()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ConditionDateExpression testItem = new ConditionDateExpression(TestApplication.UserVariable1Name, ConditionDateElements.DATE,  ConditionOperator.DATEON, TestApplication.UserVariable2Name, ConditionDateValueSource.DEFINITION);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}
		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateExpressionFoundWhenValueSourceIsText()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateExpression testItem = new ConditionDateExpression(TestApplication.UserVariable1Name, ConditionDateElements.DATE,  ConditionOperator.DATEON, TestApplication.UserVariable2Name, ConditionDateValueSource.TEXT);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateExpressionNotFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateExpression testItem = new ConditionDateExpression("UNKNOWN", ConditionDateElements.DATE,  ConditionOperator.DATEON, "UNKNOWN", ConditionDateValueSource.DEFINITION);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateExpressionEmptyVariableNameWhenValueSourceIsDefinition()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateExpression testItem = new ConditionDateExpression(String.Empty, ConditionDateElements.DATE,  ConditionOperator.DATEON, TestApplication.UserVariable2Name, ConditionDateValueSource.DEFINITION);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}
		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateExpressionEmptyVariableNameWhenValueSourceIsText()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateExpression testItem = new ConditionDateExpression(String.Empty, ConditionDateElements.DATE,  ConditionOperator.DATEON, TestApplication.UserVariable2Name, ConditionDateValueSource.TEXT);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateExpressionEmptyValueWhenValueSourceIsDefinition()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateExpression testItem = new ConditionDateExpression(TestApplication.UserVariable1Name, ConditionDateElements.DATE,  ConditionOperator.DATEON, String.Empty, ConditionDateValueSource.DEFINITION);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

// ---- ConditionDateIntervalExpression ---------------------------------

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateIntervalExpressionFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(TestApplication.UserVariable1Name, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, 1, TestApplication.UserVariable2Name);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateIntervalExpressionNotFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression("UNKNOWN", ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, 1, TestApplication.UserVariable2Name);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionDateIntervalExpressionEmptyVariableName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionDateIntervalExpression testItem = new ConditionDateIntervalExpression(String.Empty, ConditionOperator.DATEINTERVALIS, ConditionDateRelationOperator.BEFOREORAFTER, 1, TestApplication.UserVariable2Name);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

// ---- ConditionGroup ---------------------------------

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionGroupOneConditionFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionGroup testItem = new ConditionGroup();
			testItem.Conditions.Add(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionGroupTwoConditionsWithDifferentNamesFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionGroup testItem = new ConditionGroup();
			testItem.Conditions.Add(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"));
			testItem.Conditions.Add(new ConditionExpression(TestApplication.UserVariable2Name, ConditionOperator.IS, "2"));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionGroupTwoConditionsWithSameNamesFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionGroup testItem = new ConditionGroup();
			testItem.Conditions.Add(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"));
			testItem.Conditions.Add(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Objects") TestCategory("Conditions")]
		public void ConditionGroupZeroConditionsFound()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			// while ConditionValue has a Definition name, it should be ignored here
			ConditionGroup testItem = new ConditionGroup();

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

	}
}
