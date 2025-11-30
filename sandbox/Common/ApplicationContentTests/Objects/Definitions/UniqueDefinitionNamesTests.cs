using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContentTests.Support;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Definitions
{
	[TestClass]
	public class UniqueDefinitionNamesTests
	{

		private Application GetApplication()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddUserVariables(app);
			return app;
		} 
		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void Constructor()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication());
			Assert.IsFalse(testItem.LowerCaseNames);
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameFound()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication());
			Assert.IsTrue(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameToLowerCase()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication(), true);
			Assert.IsTrue(testItem.LowerCaseNames);
			Assert.IsTrue(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name.ToLowerInvariant(), enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameNotFound()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication());
			Assert.IsFalse(testItem.Add("UNKNOWN", typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());
		}
		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameEmptyStringNotFound()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication());
			Assert.IsFalse(testItem.Add(String.Empty, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());
		}
		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameAsNullNotFound()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication());
			Assert.IsFalse(testItem.Add((string)null, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameDuplicate()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication());
			Assert.IsTrue(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameFilterIncludes()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication(), false,
				(def, source) => true);
			Assert.IsTrue(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameFilterExcludes()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication(), false,
				(def, source) => false);
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameFilterIncludesWhenContains2()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication(), false,
				(def, source) => def.Name.Contains("2"));
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			Assert.IsTrue(testItem.Add(TestApplication.UserVariable2Name, typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable3Name, typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable4Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameFilterIncludesWhenContains2AndLowerCase()
		{
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(GetApplication(), true,
				(def, source) => def.Name.Contains("2"));
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable1Name, typeof(UniqueDefinitionNamesTests)));
			Assert.IsTrue(testItem.Add(TestApplication.UserVariable2Name, typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable3Name, typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.UserVariable4Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name.ToLowerInvariant(), enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

// --- by Definition

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByDefinitionFound()
		{
			var app = GetApplication();
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app);
			Assert.IsTrue(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByDefinitionToLowerCase()
		{
			var app = GetApplication();
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app, true);
			Assert.IsTrue(testItem.LowerCaseNames);
			Assert.IsTrue(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name.ToLowerInvariant(), enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}


		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByDefinitionDuplicate()
		{
			var app = GetApplication();
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app);
			Assert.IsTrue(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByDefinitionFilterIncludes()
		{
			var app = GetApplication();
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app, false,
				(def, source) => true);
			Assert.IsTrue(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByDefinitionFilterExcludes()
		{
			var app = GetApplication();
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app, false,
				(def, source) => false);
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByDefinitionFilterIncludesWhenContains2()
		{
			var app = GetApplication();
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app, false,
				(def, source) => def.Name.Contains("2"));
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			Assert.IsTrue(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable2Name, app), typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable3Name, app), typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable4Name, app), typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByDefinitionFilterIncludesWhenContains2AndLowerCase()
		{
			var app = GetApplication();
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app, true,
				(def, source) => def.Name.Contains("2"));
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable1Name, app), typeof(UniqueDefinitionNamesTests)));
			Assert.IsTrue(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable2Name, app), typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable3Name, app), typeof(UniqueDefinitionNamesTests)));
			Assert.IsFalse(testItem.Add(TestApplication.GetDefinition<Variable>(TestApplication.UserVariable4Name, app), typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name.ToLowerInvariant(), enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameWithChildName()
		{
			Application app = GetApplication();
			TestApplication.AddAlternations(app);
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app);
			Assert.IsTrue(testItem.Add(TestApplication.Alternation1Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.Alternation1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.AlternationVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}

		[TestMethod TestCategory("UniqueDefinitionNames") TestCategory("Objects")]
		public void AddByNameWithChildNameUnassigned()
		{
			Application app = GetApplication();
			TestApplication.AddAlternations(app);
			UniqueDefinitionNames testItem = new UniqueDefinitionNames(app);
			Alternation alt = TestApplication.GetDefinition<Alternation>(TestApplication.Alternation1Name, app);
			alt.VariableName = String.Empty;
			Assert.IsTrue(testItem.Add(TestApplication.Alternation1Name, typeof(UniqueDefinitionNamesTests)));
			var enumerator = testItem.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.Alternation1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());
		}


	}
}
