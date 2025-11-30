using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests.Objects.Definitions
{
	[TestClass]
	public class DefinitionResolverTests
	{

		[TestMethod TestCategory("Objects") TestCategory("DefinitionResolver")]
		public void Alternations()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddAlternations(app);
			DefinitionResolver testItem = new DefinitionResolver(app);
			testItem.SetValue(TestApplication.AlternationVariable1Name, "A1");
			testItem.SetValue(TestApplication.AlternationVariable2Name, "B2");
			testItem.SetValue(TestApplication.AlternationVariable3Name, "A3");
			Assert.AreEqual("A_1", testItem.GetValue(TestApplication.Alternation1Name).AsString());
			Assert.AreEqual("B_2", testItem.GetValue(TestApplication.Alternation2Name).AsString());
			Assert.AreEqual("A_3", testItem.GetValue(TestApplication.Alternation3Name).AsString());
		}

		[TestMethod TestCategory("Objects") TestCategory("DefinitionResolver")]
		public void UserParameters()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddUserParameters(app);
			DefinitionResolver testItem = new DefinitionResolver(app);
			testItem.SetValue(TestApplication.UserParameter1Name, "Parameter1");
			testItem.SetValue(TestApplication.UserParameter2Name, "Parameter2");
			Assert.AreEqual("Parameter1", testItem.GetValue(TestApplication.UserParameter1Name).AsString());
			Assert.AreEqual("Parameter2", testItem.GetValue(TestApplication.UserParameter2Name).AsString());
		}

		[TestMethod TestCategory("Objects") TestCategory("DefinitionResolver")]
		public void UserVariables()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddUserVariables(app);
			DefinitionResolver testItem = new DefinitionResolver(app);
			testItem.SetValue(TestApplication.UserVariable1Name, "A1");
			testItem.SetValue(TestApplication.UserVariable2Name, "B2");
			testItem.SetValue(TestApplication.UserVariable3Name, "A3");
			testItem.SetValue(TestApplication.UserVariable4Name, "B4");
			Assert.AreEqual("A1", testItem.GetValue(TestApplication.UserVariable1Name).AsString());
			Assert.AreEqual("B2", testItem.GetValue(TestApplication.UserVariable2Name).AsString());
			Assert.AreEqual("A3", testItem.GetValue(TestApplication.UserVariable3Name).AsString());
			Assert.AreEqual("B4", testItem.GetValue(TestApplication.UserVariable4Name).AsString());
		}

		[TestMethod TestCategory("Objects") TestCategory("DefinitionResolver")]
		public void ScheduleUsingGMTTimeShift()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddSchedules(app);
			DefinitionResolver testItem = new DefinitionResolver(app);
			// Schedule1 is GMTshift=0. Supported range: all days "10:00:00", "20:00:00"
			testItem.SetValue("System Date", new DateTime(2000, 1, 1,  0, 0, 0, DateTimeKind.Utc).ToLocalTime().ToString("MM-dd-yyyy HH:mm"));
			Assert.IsFalse(testItem.GetValue(TestApplication.Schedule1Name).AsBoolean());
			testItem.SetValue("System Date", new DateTime(2000, 1, 1, 10, 0, 0, DateTimeKind.Utc).ToLocalTime().ToString("MM-dd-yyyy HH:mm"));
			Assert.IsTrue(testItem.GetValue(TestApplication.Schedule1Name).AsBoolean());
		}

		[TestMethod TestCategory("Objects") TestCategory("DefinitionResolver")]
		public void ScheduleUsingGMTSourceDefinition()
		{
			Application app = TestApplication.CreateApplication();
			TestApplication.AddSchedules(app);
			DefinitionResolver testItem = new DefinitionResolver(app);
			testItem.SetValue(TestApplication.ScheduleGMTSourceVariable2Name, "-01:00:00");
			testItem.SetValue("System Date", new DateTime(2000, 1, 1,  1, 0, 0, DateTimeKind.Utc).ToLocalTime().ToString("MM-dd-yyyy HH:mm"));
			// Schedule2 is from a variable. Supported range: all days "0:00:00", "5:00:00"
			Assert.IsTrue(testItem.GetValue(TestApplication.Schedule2Name).AsBoolean());
			testItem.SetValue("System Date", new DateTime(2000, 1, 1,  6, 0, 0, DateTimeKind.Utc).ToLocalTime().ToString("MM-dd-yyyy HH:mm"));
			// Range is inclusive at Start, but exclusive at End
			Assert.IsFalse(testItem.GetValue(TestApplication.Schedule2Name).AsBoolean());
		}

	}
}
