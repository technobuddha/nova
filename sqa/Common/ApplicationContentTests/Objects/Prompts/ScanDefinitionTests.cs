using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Prompts
{
	[TestClass]
	public class ScanDefinitionTests
	{

		private Application GetApplication()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddUserVariables(app);
			return app;
		}

// --- ConditionBlock ----------------- 
		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void DynamicPromptWithName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			DynamicPrompt testItem = new DynamicPrompt(TestApplication.UserVariable1Name);

			testItem.ScanDefinitions(foundNames, typeof(DynamicPrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void DynamicPromptWithoutName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			DynamicPrompt testItem = new DynamicPrompt("");

			testItem.ScanDefinitions(foundNames, typeof(DynamicPrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void StaticPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			StaticPrompt testItem = new StaticPrompt("test");

			testItem.ScanDefinitions(foundNames, typeof(StaticPrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void LineBreak()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			LineBreak testItem = new LineBreak();

			testItem.ScanDefinitions(foundNames, typeof(LineBreak));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void MarkedLineBreak()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Prompt testItem = PromptListCreator.MarkedLineBreak();

			testItem.ScanDefinitions(foundNames, typeof(MarkedLineBreak));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void MarkedNonSpokenPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Prompt testItem = PromptListCreator.MarkedNonSpoken("test");

			testItem.ScanDefinitions(foundNames, typeof(MarkedNonSpokenPrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void MarkedSpokenPromptWithName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Prompt testItem = PromptListCreator.MarkedSpoken("Hello ", $"[{TestApplication.UserVariable1Name}]", ".");

			testItem.ScanDefinitions(foundNames, typeof(MarkedSpokenPrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void MarkedSpokenPromptWithoutName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Prompt testItem = PromptListCreator.MarkedSpoken("Hello");

			testItem.ScanDefinitions(foundNames, typeof(MarkedSpokenPrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void MarkedStaticPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Prompt testItem = PromptListCreator.MarkedStatic("test");

			testItem.ScanDefinitions(foundNames, typeof(MarkedStaticPrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void MarkedVariablePromptWithName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Prompt testItem = PromptListCreator.MarkedVariable("Hello ", $"[{TestApplication.UserVariable1Name}]", ".");

			testItem.ScanDefinitions(foundNames, typeof(MarkedVariablePrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}



		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void MarkedVariablePromptWithoutName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Prompt testItem = PromptListCreator.MarkedVariable("Hello");

			testItem.ScanDefinitions(foundNames, typeof(MarkedVariablePrompt));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void DefinitionFragmentWithName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			DefinitionFragment testItem = new DefinitionFragment(TestApplication.UserVariable1Name);

			testItem.ScanDefinitions(foundNames, typeof(DefinitionFragment));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void DefinitionFragmentWithoutName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			DefinitionFragment testItem = new DefinitionFragment("");

			testItem.ScanDefinitions(foundNames, typeof(DefinitionFragment));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("Prompts") TestCategory("Objects")]
		public void TextFragment()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			TextFragment testItem = new TextFragment("test");

			testItem.ScanDefinitions(foundNames, typeof(TextFragment));
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}


	}
}
