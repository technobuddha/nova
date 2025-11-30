using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Prompts
{
	[TestClass]
	public class DisplayWithResolverTests
	{
		[TestMethod TestCategory("Objects") TestCategory("Prompts")]
		public void NoContent()
		{
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);

			PromptList testItem = new PromptList();
			Assert.AreEqual(String.Empty, testItem.Display(resolver)); 
		}

		[TestMethod TestCategory("Objects") TestCategory("Prompts")]
		public void TextUnmarked()
		{
			const string content1 = "content1";
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);

			PromptList testItem = new PromptList()
			{
				new StaticPrompt(content1)
			};
			Assert.AreEqual(content1, testItem.Display(resolver)); 
		}
		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void TextUnmarkedWithLineFeed()
		{
			const string content1 = "content1";
			const string content2 = "content2";
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);

			PromptList testItem = new PromptList()
			{
				new StaticPrompt(content1),
				new LineBreak(),
				new StaticPrompt(content2)
			};
			Assert.AreEqual(content1 + "\n" + content2, testItem.Display(resolver)); 
		}

		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void TextMarked()
		{
			const string content1 = "content1";
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);

			PromptList testItem = new PromptList()
			{
				PromptListCreator.MarkedStatic(content1)
			};
			Assert.AreEqual(content1, testItem.Display(resolver)); 
		}
		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void TextMarkedWithLineFeed()
		{
			const string content1 = "content1";
			const string content2 = "content2";
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);

			PromptList testItem = new PromptList()
			{
				PromptListCreator.MarkedStatic(content1),
				PromptListCreator.MarkedLineBreak(),
				PromptListCreator.MarkedStatic(content2)
			};
			Assert.AreEqual(content1 + "\n" + content2, testItem.Display(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void DefinitionUnmarked()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddInternalParameters(app);
			DefinitionResolver resolver = new DefinitionResolver(app);
			resolver.SetValue(TestApplication.InternalParameter1Name, "Internal_Parameter_1");

			PromptList testItem = new PromptList()
			{
				new DynamicPrompt(TestApplication.InternalParameter1Name)
			};
			Assert.AreEqual("Internal_Parameter_1", testItem.Display(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void DefinitionMarked()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddInternalParameters(app);
			DefinitionResolver resolver = new DefinitionResolver(app);
			resolver.SetValue(TestApplication.InternalParameter1Name, "Internal_Parameter_1");

			PromptList testItem = new PromptList()
			{
				PromptListCreator.MarkedVariable("[" + TestApplication.InternalParameter1Name + "]")
			};
			Assert.AreEqual("Internal_Parameter_1", testItem.Display(resolver));
		}

		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void TwoDefinitionsUnmarked()
		{
			const string internal1	= "InternalParameter1";
			const string internal2	= "InternalParameter2";
			Application app = TestApplication.CreateApplication();
			TestApplication.AddInternalParameters(app);
			DefinitionResolver resolver = new DefinitionResolver(app);
			resolver.SetValue(TestApplication.InternalParameter1Name, internal1);
			resolver.SetValue(TestApplication.InternalParameter2Name, internal2);

			PromptList testItem = new PromptList()
			{
				new DynamicPrompt(TestApplication.InternalParameter1Name),
				new DynamicPrompt(TestApplication.InternalParameter2Name)
			};
			Assert.AreEqual(internal1 + internal2, testItem.Display(resolver)); 
		}

		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void DefinitionsAndTextUnmarked()
		{
			const string content1 = "content1";
			const string content2 = "content2";
			Application app = TestApplication.CreateApplication();
			TestApplication.AddInternalParameters(app);
			DefinitionResolver resolver = new DefinitionResolver(app);

			resolver.SetValue(TestApplication.InternalParameter1Name, "Internal_Parameter_1");
			resolver.SetValue(TestApplication.InternalParameter2Name, "Internal_Parameter_2");

			PromptList testItem = new PromptList()
			{
				new StaticPrompt(content1),
				new DynamicPrompt(TestApplication.InternalParameter1Name),
				new LineBreak(),
				new StaticPrompt(content2),
				new DynamicPrompt(TestApplication.InternalParameter2Name)
			};
			Assert.AreEqual
			(	content1 + "Internal_Parameter_1" + "\n" + content2 + "Internal_Parameter_2",
				testItem.Display(resolver)
			);
		}

		[TestMethod TestCategory("Objects") TestCategory("Prompts") TestCategory("Prompts.ToStringWithResolver")]
		public void DefinitionsAndTextMarked()
		{
			const string content1 = "content1";
			const string content2 = "content2";
			Application app = TestApplication.CreateApplication();
			TestApplication.AddInternalParameters(app);
			DefinitionResolver resolver = new DefinitionResolver(app);

			resolver.SetValue(TestApplication.InternalParameter1Name, "Internal_Parameter_1");
			resolver.SetValue(TestApplication.InternalParameter2Name, "Internal_Parameter_2");

			PromptList testItem = new PromptList()
			{
				PromptListCreator.MarkedStatic(content1),
				PromptListCreator.MarkedVariable("[" + TestApplication.InternalParameter1Name + "]"),
				PromptListCreator.MarkedLineBreak(),
				PromptListCreator.MarkedStatic(content2),
				PromptListCreator.MarkedVariable("[" + TestApplication.InternalParameter2Name + "]")
			};
			Assert.AreEqual
			(	content1 + "Internal_Parameter_1" + "\n" + content2 + "Internal_Parameter_2",
				testItem.Display(resolver)
			);
		}
	}
}
