using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.ModuleComponents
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

// --- ConditionBlock ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ConditionBlockOneDefinitionNoChildComponents()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ConditionBlock testItem = new ConditionBlock();
			testItem.Condition = new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1");

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ConditionBlockOneDefinitionOneChildComponentWithNoNames()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ConditionBlock testItem = new ConditionBlock();
			testItem.Condition = new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1");
			testItem.ConditionContents.Add(new Note());

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ConditionBlockOneDefinitionOneChildComponentWithOneDifferentName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ConditionBlock testItem = new ConditionBlock();
			testItem.Condition = new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1");
			ConditionBlock child = new ConditionBlock();
			child.Condition = new ConditionExpression(TestApplication.UserVariable2Name, ConditionOperator.IS, "2");
			testItem.ConditionContents.Add(child);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}


// --- GoTo ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void GoTo()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			GoTo testItem = new GoTo();

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

// --- LoopBlock ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void LoopBlockNoChildComponents()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			LoopBlock testItem = new LoopBlock();

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void LoopBlockOneChildComponentWithNoNames()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());

			LoopBlock testItem = new LoopBlock();
			testItem.LoopContents.Add(new Note());

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void LoopBlockOneChildComponentWithOneDifferentName()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());

			LoopBlock testItem = new LoopBlock();
			ConditionBlock child = new ConditionBlock();
			child.Condition = new ConditionExpression(TestApplication.UserVariable2Name, ConditionOperator.IS, "2");
			testItem.LoopContents.Add(child);

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

// --- ModuleAction ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ModuleActionWithNameInActionDefinition()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ModuleAction testItem = new ModuleAction(ModuleActionType.SetDefinition);
			testItem.ActionDefinition = TestApplication.UserVariable1Name;

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ModuleActionWithNameInActionValue()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ModuleAction testItem = new ModuleAction(ModuleActionType.SetDefinition);
			testItem.ActionValue = new PromptList();
			testItem.ActionValue.Add(new DynamicPrompt(TestApplication.UserVariable1Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

// ---- ModuleCase ----------------------------------------

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ModuleCaseOneWhenNoChildComponents()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ModuleCase testItem = new ModuleCase();
			testItem.When.Add(
				new ConditionBlock(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"), new List<ModuleComponent>()));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}


		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ModuleCaseTwoWhensNoChildComponentsOneOtherwiseComponent()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ModuleCase testItem = new ModuleCase();
			testItem.When.Add(
				new ConditionBlock(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"), new List<ModuleComponent>()));
			testItem.When.Add(
				new ConditionBlock(new ConditionExpression(TestApplication.UserVariable2Name, ConditionOperator.IS, "2"), new List<ModuleComponent>()));
			testItem.Otherwise = new List<ModuleComponent>();
			testItem.Otherwise.Add(
				new ConditionBlock(new ConditionExpression(TestApplication.UserVariable3Name, ConditionOperator.IS, "1"), new List<ModuleComponent>()));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable3Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}



		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ModuleCaseOneWhenWithOneChildComponent()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ModuleCase testItem = new ModuleCase();
			PromptList promptList = new PromptList();
			promptList.Add(new DynamicPrompt(TestApplication.UserVariable2Name));
			testItem.When.Add(
				new ConditionBlock(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"), 
				new List<ModuleComponent>() { new Statement(promptList) }
				));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ModuleCaseZeroWhenOtherwiseWithOneChildComponent()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ModuleCase testItem = new ModuleCase();
			testItem.Otherwise = new List<ModuleComponent>();
			testItem.Otherwise.Add(
				new ConditionBlock(new ConditionExpression(TestApplication.UserVariable1Name, ConditionOperator.IS, "1"), 
				new List<ModuleComponent>()));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

// --- Note ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void Note()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Note testItem = new Note();

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

// --- Question ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void QuestionWithNameInQuestionPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Question testItem = new Question();
			testItem.QuestionPrompt = new PromptList();
			testItem.QuestionPrompt.Add(new DynamicPrompt(TestApplication.UserVariable1Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void QuestionWithNameInPardonMe()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Question testItem = new Question();
			testItem.PardonMes = new List<PromptList> {  new PromptList() };
			testItem.PardonMes[0].Add(new DynamicPrompt(TestApplication.UserVariable1Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void QuestionWithNameInReadyPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Question testItem = new Question();
			testItem.ReadyPrompt = new PromptList();
			testItem.ReadyPrompt.Add(new DynamicPrompt(TestApplication.UserVariable1Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void QuestionWithNameInHoldPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Question testItem = new Question();
			testItem.HoldPrompt = new PromptList();
			testItem.HoldPrompt.Add(new DynamicPrompt(TestApplication.UserVariable1Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void QuestionWithNameInAll()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Question testItem = new Question();
			testItem.QuestionPrompt = new PromptList();
			testItem.QuestionPrompt.Add(new DynamicPrompt(TestApplication.UserVariable1Name));
			testItem.PardonMes = new List<PromptList> { new PromptList() };
			testItem.PardonMes[0].Add(new DynamicPrompt(TestApplication.UserVariable2Name));
			testItem.HoldPrompt = new PromptList();
			testItem.HoldPrompt.Add(new DynamicPrompt(TestApplication.UserVariable3Name));
			testItem.ReadyPrompt = new PromptList();
			testItem.ReadyPrompt.Add(new DynamicPrompt(TestApplication.UserVariable4Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable3Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable4Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

// --- ScriptSnippet ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void ScriptSnippet()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			ScriptSnippet testItem = new ScriptSnippet();

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}

// --- Statement ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void StatementWithDynamicPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Statement testItem = new Statement();
			testItem.Prompts = new PromptList();
			testItem.Prompts.Add(new DynamicPrompt(TestApplication.UserVariable1Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}

		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void StatementWithStaticPrompt()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Statement testItem = new Statement();
			testItem.Prompts = new PromptList();
			testItem.Prompts.Add(new StaticPrompt("Some text"));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsFalse(enumerator.MoveNext());

		}


// --- Transfer ------------------
		[TestMethod TestCategory("ModuleComponents") TestCategory("Objects")]
		public void TransferWithDynamicPromptsInAll()
		{
			UniqueDefinitionNames foundNames = new UniqueDefinitionNames(GetApplication());
			Transfer testItem = new Transfer();
			testItem.TransferNumber = new PromptList();
			testItem.TransferNumber.Add(new DynamicPrompt(TestApplication.UserVariable1Name));
			testItem.CallerID = new PromptList();
			testItem.CallerID.Add(new DynamicPrompt(TestApplication.UserVariable2Name));
			testItem.Intro = new PromptList();
			testItem.Intro.Add(new DynamicPrompt(TestApplication.UserVariable3Name));
			testItem.Music = new PromptList();
			testItem.Music.Add(new DynamicPrompt(TestApplication.UserVariable4Name));
			testItem.Whisper = new PromptList();
			testItem.Whisper.Add(new DynamicPrompt(TestApplication.UserVariable5Name));
			testItem.IvrNavigation = new PromptList();
			testItem.IvrNavigation.Add(new DynamicPrompt(TestApplication.UserVariable6Name));
			testItem.Presence = new PromptList();
			testItem.Presence.Add(new DynamicPrompt(TestApplication.UserVariable7Name));
			testItem.PostAccept = new PromptList();
			testItem.PostAccept.Add(new DynamicPrompt(TestApplication.UserVariable8Name));

			testItem.ScanDefinitions(foundNames);
			var enumerator = foundNames.GetEnumerator();
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable1Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable2Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable3Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable4Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable5Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable6Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable7Name, enumerator.Current);
			Assert.IsTrue(enumerator.MoveNext());
			Assert.AreEqual(TestApplication.UserVariable8Name, enumerator.Current);
			Assert.IsFalse(enumerator.MoveNext());

		}


	}
}
