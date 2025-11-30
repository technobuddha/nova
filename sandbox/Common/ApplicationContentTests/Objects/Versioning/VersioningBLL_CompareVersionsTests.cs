#if JC // must be fixed after JC's refactoring 
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContentTests.UnitTests;
using Eliza.Nova.Common.ApplicationContentTests.UnitTests.Objects;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Versioning
{
	[TestClass]
	public class VersioningBLL_CompareVersionsTests
	{
		AppCreator _appCreator = null;

		[TestInitialize]
		public void TestInitialize()
		{
			_appCreator = new UnitTests.AppCreator();
		}
		
		[TestCleanup]
		public void TestCleanup()
		{
			_appCreator.Dispose();
		}

		const string _textualDifference = "DIFFERENCE";

		const int NumberOfChildrenEntitySources = 5;	// all modules offered, plus definitions.

		/// <summary>
		/// Checks a single IDifferenceResult to be sure it is a TreeDifferenceResult
		/// with a specific entity, key, parent key, and more.
		/// Returns the EntityDifferenceResult for further evaluation.
		/// </summary>
		/// <param name="differences"></param>
		/// <param name="indexIntoDifferences"></param>
		/// <param name="expectedEntityNameType"></param>
		/// <param name="expectedKey">Can be null to ignore checking the key.</param>
		/// <param name="expectedParentKey"></param>
		/// <returns></returns>
		private IEntityDifferenceResult TestTreeDiffResultChild(IList<IDifferenceResult> differences,
			int indexIntoDifferences, Type expectedDiffResultType,
			Type expectedEntityNameType, string expectedKey = null, string expectedParentKey = null,
			bool expectedHasPropertyChanges = true, bool expectedHasChildrenOfPropertyChanges = false)
		{
			IDifferenceResult diffResult = differences[indexIntoDifferences];
			Assert.IsInstanceOfType(diffResult, expectedDiffResultType);
			BaseTreeDifferenceResult treeDiffResult = (BaseTreeDifferenceResult)diffResult;
			Assert.AreEqual(expectedHasPropertyChanges, treeDiffResult.HasPropertyChanges);
			Assert.AreEqual(expectedHasChildrenOfPropertyChanges, treeDiffResult.HasChildrenWithPropertyChanges);
			Assert.AreEqual(expectedParentKey, treeDiffResult.ParentKey);
			Assert.IsNotNull(treeDiffResult.EntityDifferenceResult);
			Assert.AreEqual(expectedEntityNameType.Name, treeDiffResult.EntityDifferenceResult.EntityName);
			if (expectedKey != null)
				Assert.AreEqual(expectedKey, treeDiffResult.EntityDifferenceResult.Key);

			return treeDiffResult.EntityDifferenceResult;
		}

		private void TestPropertiesForHasPropertyChanges(IEntityDifferenceResult entityDiffResult,
			params string[] namesOfPropertiesThatAreChanged)
		{
			foreach (var propDiffResult in entityDiffResult.PropertyDifferenceResults)
			{
				Assert.IsInstanceOfType(propDiffResult, typeof(IPropertyDifferenceResult));
				bool changed = false;
				if (namesOfPropertiesThatAreChanged != null && 
					namesOfPropertiesThatAreChanged.Contains(((IPropertyDifferenceResult)propDiffResult).Property))
					changed = true;
				Assert.AreEqual(changed, propDiffResult.HasPropertyChanges);
			}

		}
//--- test cases ---------------------------------------------	

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL") TestCategory("Object Comparison")]
		public void VersioningBLL_CompareVersions_MinimalSpeechApp_Identical()
		{
			int appId = _appCreator.CreateSpeechApp(null, null, true);
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";


			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			int earliestAppVersionId = bll.NewVersion(mpk, appId, 0, "Earliest");
			int latestAppVersionId = bll.NewVersion(mpk, appId, 0, "Latest");

			var results = bll.CompareVersions(earliestAppVersionId, latestAppVersionId);

			Assert.IsNotNull(results);
			Assert.AreEqual(NumberOfChildrenEntitySources, results.Count);

			IEntityDifferenceResult entityDiffResult = TestTreeDiffResultChild(results,
				0, typeof(NoChangeTreeDifferenceResult), typeof(SpeechApplication),
				appId.ToString(), null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				1, typeof(NoChangeTreeDifferenceResult), typeof(FlowModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				2, typeof(NoChangeTreeDifferenceResult), typeof(OutboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				3, typeof(NoChangeTreeDifferenceResult), typeof(InboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL") TestCategory("Object Comparison")]
		public void VersioningBLL_CompareVersions_MinimalSpeechApp_Different_AppDescription()
		{
			_appCreator.PrepareApplication = (appl) => appl.Description = "ORIGINAL";

			int appId = _appCreator.CreateSpeechApp(null, null, true);

			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";


			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			int earliestAppVersionId = bll.NewVersion(mpk, appId, 0, "Earliest");

			Application app = ApplicationFactory.Load(appId);
			app.Description = _textualDifference;
			ApplicationFactory.Save(app);

			int latestAppVersionId = bll.NewVersion(mpk, appId, 0, "Latest");

			var results = bll.CompareVersions(earliestAppVersionId, latestAppVersionId);

			Assert.IsNotNull(results);
			Assert.AreEqual(NumberOfChildrenEntitySources, results.Count);

			IEntityDifferenceResult entityDiffResult = TestTreeDiffResultChild(results,
				0, typeof(NoChangeTreeDifferenceResult), typeof(SpeechApplication),
				appId.ToString(), null, true, true);
			TestPropertiesForHasPropertyChanges(entityDiffResult, nameof(Application.Description));

			entityDiffResult = TestTreeDiffResultChild(results,
				1, typeof(NoChangeTreeDifferenceResult), typeof(FlowModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				2, typeof(NoChangeTreeDifferenceResult), typeof(OutboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				3, typeof(NoChangeTreeDifferenceResult), typeof(InboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL") TestCategory("Object Comparison")]
		public void VersioningBLL_CompareVersionsToCurrent_MinimalSpeechApp_Identical()
		{
			int appId = _appCreator.CreateSpeechApp(null, null, true);
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";


			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			int earliestAppVersionId = bll.NewVersion(mpk, appId, 0, "Earliest");
			int latestAppVersionId = 0;

			var results = bll.CompareVersions(earliestAppVersionId, latestAppVersionId);

			Assert.IsNotNull(results);
			Assert.AreEqual(NumberOfChildrenEntitySources, results.Count);

			IEntityDifferenceResult entityDiffResult = TestTreeDiffResultChild(results,
				0, typeof(NoChangeTreeDifferenceResult), typeof(SpeechApplication),
				appId.ToString(), null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				1, typeof(NoChangeTreeDifferenceResult), typeof(FlowModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				2, typeof(NoChangeTreeDifferenceResult), typeof(OutboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				3, typeof(NoChangeTreeDifferenceResult), typeof(InboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL") TestCategory("Object Comparison")]
		public void VersioningBLL_CompareVersionsToCurrent_MinimalSpeechApp_Different_AppDescription()
		{
			_appCreator.PrepareApplication = (appl) => appl.Description = "ORIGINAL";

			int appId = _appCreator.CreateSpeechApp(null, null, true);

			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";


			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			int earliestAppVersionId = bll.NewVersion(mpk, appId, 0, "Earliest");

			Application app = ApplicationFactory.Load(appId);
			app.Description = _textualDifference;
			ApplicationFactory.Save(app);

			int latestAppVersionId = 0;

			var results = bll.CompareVersions(earliestAppVersionId, latestAppVersionId);

			Assert.IsNotNull(results);
			Assert.AreEqual(NumberOfChildrenEntitySources, results.Count);

			IEntityDifferenceResult entityDiffResult = TestTreeDiffResultChild(results,
				0, typeof(NoChangeTreeDifferenceResult), typeof(SpeechApplication),
				appId.ToString(), null, true, true);
			TestPropertiesForHasPropertyChanges(entityDiffResult, nameof(Application.Description));

			entityDiffResult = TestTreeDiffResultChild(results,
				1, typeof(NoChangeTreeDifferenceResult), typeof(FlowModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				2, typeof(NoChangeTreeDifferenceResult), typeof(OutboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				3, typeof(NoChangeTreeDifferenceResult), typeof(InboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);
		}


		[TestMethod TestCategory("Object") TestCategory("VersioningBLL") TestCategory("Object Comparison")]
		public void VersioningBLL_CompareVersions_MinimalSpeechAppWithNoteComponents_Identical()
		{
			_appCreator.PrepareModule = (m) =>
			{
				if (m is InboundModule)
				{
					Guid id = Guid.NewGuid();
					Note note = new Note("ORIGINAL") { ID = id };
					List<ModuleComponent> components = new List<ModuleComponent>();
					components.Add(note);
					((InboundModule)m).Components.Add("en", components); 
				}
			};
			int appId = _appCreator.CreateSpeechApp(null, null, true);
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";


			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			int earliestAppVersionId = bll.NewVersion(mpk, appId, 0, "Earliest");
			int latestAppVersionId = bll.NewVersion(mpk, appId, 0, "Latest");

			var results = bll.CompareVersions(earliestAppVersionId, latestAppVersionId);

			Assert.IsNotNull(results);
			Assert.AreEqual(NumberOfChildrenEntitySources, results.Count);

			IEntityDifferenceResult entityDiffResult = TestTreeDiffResultChild(results,
				0, typeof(NoChangeTreeDifferenceResult), typeof(SpeechApplication),
				appId.ToString(), null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				1, typeof(NoChangeTreeDifferenceResult), typeof(FlowModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				2, typeof(NoChangeTreeDifferenceResult), typeof(OutboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				3, typeof(NoChangeTreeDifferenceResult), typeof(InboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL") TestCategory("Object Comparison")]
		public void VersioningBLL_CompareVersions_MinimalSpeechAppWithNoteComponents_Different()
		{
			_appCreator.PrepareModule = (m) =>
			{
				if (m is InboundModule)
				{
					Guid id = Guid.NewGuid();
					Note note = new Note("ORIGINAL") { ID = id };
					List<ModuleComponent> components = new List<ModuleComponent>();
					components.Add(note);
					((InboundModule)m).Components.Add("en", components); 
				}
			};
			int appId = _appCreator.CreateSpeechApp(null, null, true);
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";


			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			int earliestAppVersionId = bll.NewVersion(mpk, appId, 0, "Earliest");
			CompleteApplication midpoint = new CompleteApplication(appId);
			KeyValuePair<int, Module> moduleKV = midpoint.Modules.First(m => m.Value is InboundModule);
			List<ModuleComponent> existing = null;
			((InboundModule)moduleKV.Value).Components.TryGetValue(ModuleEntitySourceMaker.DefaultLanguage,
				out existing);
			existing.Add(new Note(_textualDifference) { ID = Guid.NewGuid() });
			ModuleFactory.Save(moduleKV.Value);

			int latestAppVersionId = bll.NewVersion(mpk, appId, 0, "Latest");

			var results = bll.CompareVersions(earliestAppVersionId, latestAppVersionId);

			Assert.IsNotNull(results);
			Assert.AreEqual(NumberOfChildrenEntitySources, results.Count);

			IEntityDifferenceResult entityDiffResult = TestTreeDiffResultChild(results,
				0, typeof(NoChangeTreeDifferenceResult), typeof(SpeechApplication),
				appId.ToString(), null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				1, typeof(NoChangeTreeDifferenceResult), typeof(FlowModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				2, typeof(NoChangeTreeDifferenceResult), typeof(OutboundModule),
				null, null, false, false);
			TestPropertiesForHasPropertyChanges(entityDiffResult);

			entityDiffResult = TestTreeDiffResultChild(results,
				3, typeof(NoChangeTreeDifferenceResult), typeof(InboundModule),
				null, null, true, true);
			TestPropertiesForHasPropertyChanges(entityDiffResult);
		}


	}
}
#endif