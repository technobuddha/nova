using System;
using System.IO;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.ElizaUsers.Core;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility;

namespace PlatformIntegration.Tests
{
	[TestClass]
	public class EmailModuleSelectorTests
	{
		static string pathToTestData			= @"..\..\Test Data\EmailModuleSelectorTestData";
		static string pathToCaseLogic			= pathToTestData + @"\Case Logic.json";
		static string pathToComplexCondition	= pathToTestData + @"\Complex Condition.json";
		static string pathToBranchingLogic		= pathToTestData + @"\Branching Logic.json";
		static string pathToAZAdultFemale		= pathToTestData + @"\AZ.Adult.Female.xml";
		static string pathToMAAdultFemale		= pathToTestData + @"\MA.Adult.Female.xml";
		static string pathToMAAdultMale			= pathToTestData + @"\MA.Adult.Male.xml";
		static string pathToNHAdultFemale		= pathToTestData + @"\NH.Adult.Female.xml";
		static string pathToNHAdultMale			= pathToTestData + @"\NH.Adult.Male.xml";
		static string pathToNHPediFemale		= pathToTestData + @"\NH.Pedi.Female.xml";
		static string pathToNHPediMale			= pathToTestData + @"\NH.Pedi.Male.xml";

		[TestMethod]
		public void CaseLogic_AdultMale()
		{
			// should fetch an email module named "For men" from application "Case Logic"
			User user = GetUserFrom(pathToMAAdultMale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToCaseLogic);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);
			Assert.AreEqual(emailModule.Name, "For men");
		}

		[TestMethod]
		public void CaseLogic_AdultFemale()
		{
			// should fetch an email module named "For women" from application "Case Logic"
			User user = GetUserFrom(pathToMAAdultFemale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToCaseLogic);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);
			Assert.AreEqual(emailModule.Name, "For women");
		}

#if false 
		// removed 3/24/17 rlane - this test is sensitive to the time of day that it
		// is run and is therefore not suitable for use in automated testing, which
		// can happen at any time of day.
		[TestMethod]
		public void ComplexCondition_MAAdultsPM_Male()
		{
			// should fetch an email module named "MA Adults in the evening" from application "ComplexCondition"
			User user = GetUserFrom(pathToMAAdultMale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToComplexCondition);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);

			Assert.AreEqual(emailModule.Name, "MA Adults in the evening");
		}
#endif
		[TestMethod]
		public void ComplexCondition_MAAdultsPM()
		{
			// should fetch an email module named "MA Adults in the evening" from application "ComplexCondition" if run in PM day-part
			// otherwise should fetch email module named "Anybody else" from application "ComplexCondition"
			User user = GetUserFrom(pathToMAAdultMale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToComplexCondition);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);

			if (PlatformIntegrationHelpers.TimeOfDayFor(user) == "PM")
				Assert.AreEqual(emailModule.Name, "MA Adults in the evening");
			else
				Assert.AreEqual(emailModule.Name, "Anybody else");
		}

		[TestMethod]
		public void ComplexCondition_NHAdultsAM()
		{
			// should fetch an email module named "NH Adults in the morning" from application "ComplexCondition" if run in AM day-part
			// otherwise should fetch email module named "Anybody else" from application "ComplexCondition"
			User user = GetUserFrom(pathToNHAdultFemale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToComplexCondition);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);

			if (PlatformIntegrationHelpers.TimeOfDayFor(user) == "AM")
				Assert.AreEqual(emailModule.Name, "NH Adults in the morning");
			else
				Assert.AreEqual(emailModule.Name, "Anybody else");
		}

		[TestMethod]
		public void ComplexCondition_AZAdult()
		{
			// should fetch email module named "Anybody else" from application "ComplexCondition"
			User user = GetUserFrom(pathToAZAdultFemale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToComplexCondition);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);
			Assert.AreEqual(emailModule.Name, "Anybody else");
		}

		[TestMethod]
		public void ComplexCondition_Pedi()
		{
			// should fetch email module named "Anybody else" from application "ComplexCondition"
			User user = GetUserFrom(pathToNHPediMale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToComplexCondition);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);
			Assert.AreEqual(emailModule.Name, "Anybody else");
		}

		[TestMethod]
		public void BranchingLogic_MA()
		{
			// should fetch email module named "MA residents" from application "Branching Logic"
			User user = GetUserFrom(pathToMAAdultMale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToBranchingLogic);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);
			Assert.AreEqual(emailModule.Name, "MA residents");
		}

		[TestMethod]
		public void BranchingLogic_MaleNonMA()
		{
			// should fetch email module named "Non-MA men" from application "Branching Logic"
			User user = GetUserFrom(pathToNHPediMale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToBranchingLogic);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);
			Assert.AreEqual(emailModule.Name, "Non-MA men");
		}


		[TestMethod]
		public void BranchingLogic_FemaleNonMA()
		{
			// should fetch email module named "Non-MA women" from application "Branching Logic"
			User user = GetUserFrom(pathToAZAdultFemale);
			Assert.AreNotEqual(user, null);
			EmailApplication emailApplication = GetEmailApplicationFrom(pathToBranchingLogic);
			Assert.AreNotEqual(emailApplication, null);
			EmailModuleSelector emailModuleSelector = new EmailModuleSelector();
			EmailModule emailModule = emailModuleSelector.SelectEmailModuleFor(emailApplication, user);
			Assert.AreNotEqual(emailModule, null);
			Assert.AreEqual(emailModule.Name, "Non-MA women");
		}


		static private EmailApplication GetEmailApplicationFrom(string pathToApplicationJson)
		{
			try
			{
				string applicationJson = File.ReadAllText(pathToApplicationJson);
				CompleteApplication completeApplication = BasicSerializer.DeserializeFromJson<CompleteApplication>(applicationJson);
				if (completeApplication == null)
					throw new Exception(string.Format("Failed to get a complete application from {0}.", pathToApplicationJson));
				Application application = completeApplication.Application;
				if (application == null)
					throw new Exception(string.Format("Application in complete application created from {0} is null", pathToApplicationJson));
				EmailApplication emailApplication = application as EmailApplication;
				if (emailApplication == null)
					throw new Exception(string.Format("Application {0} is not an email application", application.Name));
				return emailApplication;
			}
			catch
			{
				throw;
			}
		}


		static private User GetUserFrom(string pathToUserXml)
		{
			try
			{
				string userXml = File.ReadAllText(pathToUserXml);
				return User.FromXml<User>(userXml);
			}
			catch
			{
				throw;
			}
		}
	}
}
