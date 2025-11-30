using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	[TestClass]
	public class AppVersionTests
	{
		#region AppVersion
		const int applicationId = 10;
		const int releaseStateId = 20;
		const string userDisplayName = "displayname";
		DateTime created = new DateTime(2010, 1, 1);
		DateTime restored = new DateTime(2020, 1, 1);
		const string description = "some text";

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_SetNonJsonProperties()
		{
			AppVersion appVersion = new AppVersion();
			appVersion.ApplicationID = applicationId;
			appVersion.ReleaseStateID = releaseStateId;
			appVersion.Created = created;
			appVersion.Restored = restored;
			appVersion.UserDisplayName = userDisplayName;
			appVersion.Description = description;

			Assert.AreEqual(applicationId, appVersion.ApplicationID);
			Assert.AreEqual(releaseStateId, appVersion.ReleaseStateID);
			Assert.AreEqual(created, appVersion.Created);
			Assert.AreEqual(restored, appVersion.Restored);
			Assert.AreEqual(userDisplayName, appVersion.UserDisplayName);
			Assert.AreEqual(description, appVersion.Description);
		}

		/// <summary>
		/// Runner for testing AppVersion.Equals
		/// </summary>
		/// <param name="item1">Must not be null.</param>
		/// <param name="item2"></param>
		void AppVersion_Equals_Runner(AppVersion item1, AppVersion item2, bool expected)
		{
			Assert.IsNotNull(item1);
			Assert.AreEqual(expected, item1.Equals(item2));
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_True_IdenticalClass()
		{
			AppVersion value = new AppVersion();
			AppVersion_Equals_Runner(value, value, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_True_NoAssignments()
		{
			AppVersion item1 = new AppVersion();
			AppVersion item2 = new AppVersion();
			AppVersion_Equals_Runner(item1, item2, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_True_AllAssignedSame()
		{
			AppVersion item1 = new AppVersion()
			{
				ApplicationID = applicationId,
				ReleaseStateID = releaseStateId,
				Created = created,
				Restored = restored,
				UserDisplayName = userDisplayName,
				Description = description,
			};
			AppVersion item2 = new AppVersion()
			{
				ApplicationID = applicationId,
				ReleaseStateID = releaseStateId,
				Created = created,
				Restored = restored,
				UserDisplayName = userDisplayName,
				Description = description,
			};
			AppVersion_Equals_Runner(item1, item2, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_False_ApplicationId()
		{
			AppVersion item1 = new AppVersion()
			{
				ApplicationID = applicationId
			};
			AppVersion item2 = new AppVersion()
			{
				ApplicationID = applicationId + 10
			};
			AppVersion_Equals_Runner(item1, item2, false);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_False_ReleaseStateId()
		{
			AppVersion item1 = new AppVersion()
			{
				ReleaseStateID = releaseStateId
			};
			AppVersion item2 = new AppVersion()
			{
				ReleaseStateID = releaseStateId + 10
			};
			AppVersion_Equals_Runner(item1, item2, false);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_False_Created()
		{
			AppVersion item1 = new AppVersion()
			{
				Created = created
			};
			AppVersion item2 = new AppVersion()
			{
				Created = created.AddDays(1)
			};
			AppVersion_Equals_Runner(item1, item2, false);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_False_Restored()
		{
			AppVersion item1 = new AppVersion()
			{
				Restored = restored
			};
			AppVersion item2 = new AppVersion()
			{
				Restored = restored.AddDays(1)
			};
			AppVersion_Equals_Runner(item1, item2, false);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_False_Description()
		{
			AppVersion item1 = new AppVersion()
			{
				Description = description
			};
			AppVersion item2 = new AppVersion()
			{
				Description = description + "abc"
			};
			AppVersion_Equals_Runner(item1, item2, false);
		}
		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_Equals_False_UserDisplayName()
		{
			AppVersion item1 = new AppVersion()
			{
				UserDisplayName = userDisplayName
			};
			AppVersion item2 = new AppVersion()
			{
				UserDisplayName = userDisplayName + "def"
			};
			AppVersion_Equals_Runner(item1, item2, false);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_SetApplicationJson()
		{
			Application app = new SpeechApplication("Name", "Description", null);
			const string moduleName1 = "ModuleName1";
			int moduleID1 = 10;
			const string moduleName2 = "ModuleName2";
			int moduleID2 = 20;
			IList<Module> modules = new List<Module>();
			modules.Add(new InboundModule(moduleName1, moduleID1, applicationId));
			modules.Add(new OutboundModule(moduleName2, moduleID2, applicationId));
			CompleteApplication completeApp = new CompleteApplication(app, modules);
			string json = BasicSerializer.SerializeToJson<CompleteApplication>(completeApp);

			AppVersion appVersion = new AppVersion();
			appVersion.ApplicationJson = json;

			Assert.AreEqual(json, appVersion.ApplicationJson);
			Assert.IsNotNull(appVersion.Application);
			Assert.AreEqual("Name", appVersion.Application.Application.Name);
			Assert.AreEqual("Description", appVersion.Application.Application.Description);

			Assert.IsTrue(completeApp.Equals(appVersion.Application));
		}
		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersion_GetApplicationJson()
		{
			Application app = new SpeechApplication("Name", "Description", null);
			const string moduleName1 = "ModuleName1";
			int moduleID1 = 10;
			const string moduleName2 = "ModuleName2";
			int moduleID2 = 20;
			IList<Module> modules = new List<Module>();
			modules.Add(new InboundModule(moduleName1, moduleID1, applicationId));
			modules.Add(new OutboundModule(moduleName2, moduleID2, applicationId));
			CompleteApplication completeApp = new CompleteApplication(app, modules);
			string json = BasicSerializer.SerializeToJson<CompleteApplication>(completeApp);

			AppVersion appVersion = new AppVersion();
			appVersion.Application = completeApp;

			Assert.IsNotNull(appVersion.ApplicationJson);
			Assert.AreEqual(json, appVersion.ApplicationJson);
		}


		#endregion

	}
}
