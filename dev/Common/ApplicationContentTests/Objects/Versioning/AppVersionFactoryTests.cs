#if false // must be fixed after JC's refactoring 
using Eliza.Nova.Common.ApplicationContent.Objects;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Programs;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Npgsql;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Threading;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{

	/// <summary>
	/// ALERT: Requires a Program node named "Unit Tests Root Program"
	/// somewhere in the database where it will attach an application record.
	/// </summary>
	[TestClass]
	public class AppVersionFactoryTests
	{
		public AppVersionFactoryTests()
		{
			app1 = new SpeechApplication("name1", "description1", null);
			modules1 = new List<Module>();
			modules1.Add(new InboundModule(moduleName1, applicationId));
			modules1.Add(new OutboundModule(moduleName2, applicationId));
			modulesjson1 = BasicSerializer.SerializeToJson<IList<Module>>(modules1);
			completeApp1 = new CompleteApplication(app1, modules1);
			appJson1 = BasicSerializer.SerializeToJson<CompleteApplication>(completeApp1);

			app2 = new SpeechApplication("name2", "description2", null);
			modules2 = new List<Module>();
			modules2.Add(new InboundModule(moduleName3, applicationId));
			modulesjson2 = BasicSerializer.SerializeToJson<IList<Module>>(modules2);
			completeApp2 = new CompleteApplication(app2, modules2);

			appJson2 = BasicSerializer.SerializeToJson<CompleteApplication>(completeApp2);

		}

		[TestInitialize]
		public void TestInitialize()
		{
			// Always have an existing program named somewhere.
			const string ProgramNameToFind = "Unit Tests Root Program";
			int? programId = ProgramFactory.FindFirstByName(ProgramNameToFind);
			Assert.IsNotNull(programId);
			Application application = new SpeechApplication(Guid.NewGuid().ToString(), "", null);
			application.ProgramId = programId.Value;
			ApplicationFactory.Save(application);
			applicationId = application.ApplicationId.Value;
		}
		
		[TestCleanup]
		public void TestCleanup()
		{
			if (applicationId > 0)
				ApplicationFactory.Delete(applicationId);
		}

		int applicationId = 0;
		const int releaseStateId1 = 20;
		const string userDisplayName1 = "displayname";
		DateTime created1 = new DateTime(2010, 1, 1);
		DateTime restored1 = new DateTime(2020, 1, 1);
		const string description1 = "some text";
		const int releaseStateId2 = 202;
		const string userDisplayName2 = "displayname2";
		DateTime created2 = new DateTime(2010, 1, 2);
		DateTime restored2 = new DateTime(2020, 1, 2);
		const string description2 = "some text2";

		Application app1 = null;	// assigned in the constructor
		string appJson1 = null; // assigned in the constructor
		CompleteApplication completeApp1 = null; // assigned in the constructor
		Application app2 = null;	// assigned in the constructor
		string appJson2 = null;	// assigned in the constructor
		CompleteApplication completeApp2 = null; // assigned in the constructor
		const string moduleName1 = "ModuleName1";
		const string moduleName2 = "ModuleName2";
		const string moduleName3 = "ModuleName3";
		IList<Module> modules1 = null; // assigned in the constructor
		string modulesjson1 = null; // assigned in the constructor
		IList<Module> modules2 = null; // assigned in the constructor
		string modulesjson2 = null; // assigned in the constructor

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_NoRecordForId()
		{
			const int id = 10;

			// ensure previous test doesn't impact this one
			AppVersionFactory.Delete(id);
			Assert.IsNull(AppVersionFactory.Load(id, false));
		}

		private void AppVersionFactory_Load_Runner(int idToLoad, AppVersion expected, bool excludeJson = false)
		{
			AppVersion fromLoad = AppVersionFactory.Load(idToLoad, excludeJson);
			Assert.IsNotNull(fromLoad);
			Assert.AreEqual(idToLoad, fromLoad.ID);
			Assert.AreEqual(expected.ApplicationID, fromLoad.ApplicationID);
			Assert.AreEqual(expected.Created, fromLoad.Created);
			Assert.AreEqual(expected.Restored, fromLoad.Restored);
			Assert.AreEqual(expected.ReleaseStateID, fromLoad.ReleaseStateID);
			Assert.AreEqual(expected.UserDisplayName, fromLoad.UserDisplayName);
			Assert.AreEqual(expected.Description, fromLoad.Description);
			Assert.AreEqual(expected.ApplicationJson, fromLoad.ApplicationJson);

		}

		/// <summary>
		/// Goes through the process of an object life cycle.
		/// Load - should not be present
		/// New
		/// Load - should be present
		/// Save
		/// Get - should match changed
		/// Delete
		/// Get - should not be present
		/// </summary>
		private void AppVersionFactory_CRUD_Runner(AppVersion forNew, AppVersion forSave, AppVersion forLoadAfterSave = null)
		{

			int id = AppVersionFactory.New(forNew);
			Assert.AreEqual(id, forNew.ID);
			AppVersionFactory_Load_Runner(id, forNew);

			forSave.ID = id;
			AppVersionFactory.Save(forSave);

			if (forLoadAfterSave == null)
				forLoadAfterSave = forSave;

			AppVersionFactory_Load_Runner(id, forLoadAfterSave);

			AppVersionFactory.Delete(id);
			Assert.IsNull(AppVersionFactory.Load(id, false));

		}

		// Never assigns Restored or Description
		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_CRUD_AllAssigned()
		{
			AppVersion forNew = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
				ApplicationJson = appJson1,
			};

			AppVersion forSave = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created2,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
				ApplicationJson = appJson2,
			};


			AppVersionFactory_CRUD_Runner(forNew, forSave);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_CRUD_2()
		{
			AppVersion forNew = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				ApplicationJson = appJson1,
			};

			AppVersion forSave = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				ApplicationJson = appJson2,
			};

			AppVersionFactory_CRUD_Runner(forNew, forSave);
		}

		// Adds Restored and Description on Save
		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_CRUD_3()
		{
			AppVersion forNew = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
//				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
//				Description = description1,
				ApplicationJson = appJson1,
			};

			AppVersion forSave = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created2,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
				ApplicationJson = appJson2,
			};


			AppVersionFactory_CRUD_Runner(forNew, forSave);
		}


		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_CRUD_NoJson()
		{
			AppVersion forNew = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
//				ApplicationJson = appJson1,
			};

			AppVersion forSave = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created2,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
//				ApplicationJson = appJson2,
			};


			AppVersionFactory_CRUD_Runner(forNew, forSave);
		}

		// Json is assigned on Save but null on New
		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_CRUD_SaveAssignsJson()
		{
			AppVersion forNew = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
//				ApplicationJson = appJson1,
			};

			AppVersion forSave = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created2,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
				ApplicationJson = appJson2,
			};


			AppVersionFactory_CRUD_Runner(forNew, forSave);
		}

		// Json is assigned on New but null on Save
		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_CRUD_NewAssignsJson()
		{
			AppVersion forNew = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
				ApplicationJson = appJson1,
			};

			AppVersion forSave = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created2,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
//				ApplicationJson = appJson2,
			};

			AppVersion forLoadAfterSave = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created2,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
				ApplicationJson = appJson1,	// here's the change. AppJson1, not null
			};

			AppVersionFactory_CRUD_Runner(forNew, forSave, forLoadAfterSave);
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_List_Descending()
		{
			DateTime older = DateTime.Today;
			DateTime newer = DateTime.Today.AddDays(1);

			AppVersion forNew1 = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = older,
				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
				ApplicationJson = appJson1,
			};

			AppVersion forNew2 = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = newer,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
				ApplicationJson = appJson2,
			};

			AppVersionFactory.DeleteApplication(applicationId);  // left over from previous failure

			int id1 = AppVersionFactory.New(forNew1);
			int id2 = AppVersionFactory.New(forNew2);

			IList<AppVersion> items = AppVersionFactory.List(applicationId, false);
			Assert.IsNotNull(items);
			Assert.AreEqual(2, items.Count);

			Assert.AreEqual(newer, items[0].Created);
			Assert.AreEqual(older, items[1].Created);

			AppVersionFactory.DeleteApplication(applicationId);  // clean up
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_List_Ascending()
		{
			DateTime older = DateTime.Today;
			DateTime newer = DateTime.Today.AddDays(1);

			AppVersion forNew1 = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = older,
				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
				ApplicationJson = appJson1,
			};

			AppVersion forNew2 = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = newer,
				Restored = restored2,
				ReleaseStateID = releaseStateId2,
				UserDisplayName = userDisplayName2,
				Description = description2,
				ApplicationJson = appJson2,
			};

			AppVersionFactory.DeleteApplication(applicationId);  // left over from previous failure

			int id1 = AppVersionFactory.New(forNew1);
			int id2 = AppVersionFactory.New(forNew2);

			IList<AppVersion> items = AppVersionFactory.List(applicationId, true);
			Assert.IsNotNull(items);
			Assert.AreEqual(2, items.Count);

			Assert.AreEqual(older, items[0].Created);
			Assert.AreEqual(newer, items[1].Created);

			AppVersionFactory.DeleteApplication(applicationId);  // clean up
		}

		[TestMethod TestCategory("Object") TestCategory("AppVersion")]
		public void AppVersionFactory_UpdateRestore()
		{
			DateTime older = DateTime.Today;
			DateTime newer = DateTime.Today.AddDays(1);

			AppVersion forNew = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
				Restored = restored1,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
				ApplicationJson = appJson1,
			};

			AppVersion forLoadAfterUpdate = new AppVersion()
			{
				ApplicationID = applicationId,
				Created = created1,
				Restored = restored2,
				ReleaseStateID = releaseStateId1,
				UserDisplayName = userDisplayName1,
				Description = description1,
				ApplicationJson = appJson1,
			};

			AppVersionFactory.DeleteApplication(applicationId);  // left over from previous failure

			int id1 = AppVersionFactory.New(forNew);
			AppVersionFactory.UpdateRestored(id1, restored2);

			AppVersionFactory_Load_Runner(id1, forLoadAfterUpdate);

			AppVersionFactory.Delete(id1);  // clean up
		}
	}
}
#endif