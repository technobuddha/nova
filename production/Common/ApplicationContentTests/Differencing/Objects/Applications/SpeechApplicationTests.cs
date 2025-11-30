using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.Modules
{
	[TestClass]
	public class SpeechApplicationTests
	{

//--- support functions --------------------------------------
		public SpeechApplicationTests()
		{
			_defaultVoiceTalents = new Dictionary<string, string>();
		}

		private SpeechApplication CreateDefaultSpeechApplication(string applicationName = _defaultApplicationName,
			string description = null)
		{
			SpeechApplication application = new SpeechApplication(applicationName, description, null);
			application.ApplicationId = _defaultApplicationID;
			application.Languages.Add(_defaultLanguage);
			application.DefaultLanguage = _defaultLanguage;
			return application;
		}

		private int _defaultApplicationID = 100;
		const string _defaultApplicationName = "ApplicationName";
		private Dictionary<string, string> _defaultVoiceTalents;
		private string _defaultLanguage = "en";

		string _textDifference = "DIFFERENT";

//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(EntityDifferenceDetector), 7);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(SpeechApplication.Name), original.Name,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource,
				nameof(SpeechApplication.Description), original.Description,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(SpeechApplication.PopulationType), original.PopulationType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(SpeechApplication.Languages), original.Languages,
				typeof(EnumerableOfTDifferenceDetector<string>));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(SpeechApplication.DefaultLanguage), original.DefaultLanguage,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(SpeechApplication.ReleaseStateId), original.ReleaseStateId,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(SpeechApplication.VoiceTalents), original.VoiceTalents,
				typeof(EnumerableOfTDifferenceDetector<string>));
		}
		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();
			SpeechApplication revision = CreateDefaultSpeechApplication();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Name()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();
			SpeechApplication revision = CreateDefaultSpeechApplication();
			revision.Name = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(SpeechApplication.Name), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultApplicationName, _textDifference, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Description()
		{
			const string defaultOrigDescription = "abc";
			SpeechApplication original = CreateDefaultSpeechApplication();
			original.Description = defaultOrigDescription;
			SpeechApplication revision = CreateDefaultSpeechApplication();
			revision.Description = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(SpeechApplication.Description), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				defaultOrigDescription, _textDifference, DifferenceType.Changed);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_PopulationType()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();
			original.PopulationType = ApplicationPopulationType.Adult;
			SpeechApplication revision = CreateDefaultSpeechApplication();
			revision.PopulationType =  ApplicationPopulationType.Pediatric;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(SpeechApplication.PopulationType), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ApplicationPopulationType.Adult), 
				Convert.ToInt32(ApplicationPopulationType.Pediatric), DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Languages()
		{
			const string defaultOrigLanguages = "abc";
			SpeechApplication original = CreateDefaultSpeechApplication();
			original.Languages.Add(defaultOrigLanguages);
			SpeechApplication revision = CreateDefaultSpeechApplication();
			revision.Languages.Add(_textDifference);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(SpeechApplication.Languages), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(ListOfTDifferenceResult<string>), 
				original.Languages, revision.Languages, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_DefaultLanguage()
		{
			const string defaultOrigDefaultLanguage = "en";
			SpeechApplication original = CreateDefaultSpeechApplication();
			original.DefaultLanguage = defaultOrigDefaultLanguage;
			SpeechApplication revision = CreateDefaultSpeechApplication();
			revision.DefaultLanguage = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(SpeechApplication.DefaultLanguage), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				defaultOrigDefaultLanguage, _textDifference, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ReleaseStateId()
		{
			const int defaultOrigReleaseStateId = 10;
			const int defaultRevReleaseStateId = 20;

			SpeechApplication original = CreateDefaultSpeechApplication();
			original.ReleaseStateId = defaultOrigReleaseStateId;
			SpeechApplication revision = CreateDefaultSpeechApplication();
			revision.ReleaseStateId = defaultRevReleaseStateId;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(SpeechApplication.ReleaseStateId), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(IntegerDifferenceResult), 
				defaultOrigReleaseStateId, defaultRevReleaseStateId, DifferenceType.Changed);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_VoiceTalents()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();
			original.VoiceTalents.Add("abc");
			SpeechApplication revision = CreateDefaultSpeechApplication();
			revision.VoiceTalents.Add(_textDifference);
			EnumerableOfTDifferenceDetector<string> tdd = new EnumerableOfTDifferenceDetector<string>();
			object expectedOriginalVoiceTalents = tdd.PrepareValue(original.VoiceTalents);
			object expectedRevisionVoiceTalents = tdd.PrepareValue(revision.VoiceTalents);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ApplicationId.ToString(), 
				typeof(ApplicationEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ApplicationId.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(SpeechApplication.VoiceTalents), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(ListOfTDifferenceResult<string>), 
				expectedOriginalVoiceTalents, expectedRevisionVoiceTalents, DifferenceType.Changed);

		}

	//!!WARNING: This must be replaced when Definitions become Children. 
		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NoChildren()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultApplicationID.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 0);
		}


#if false


		[Test Method TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_ZeroChildInComponents()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();
			AddToComponents(original, "en", 0);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultApplicationID.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			Assert.IsNotNull(children[0]);
			Assert.IsInstanceOfType(children[0].Entity, typeof(ModuleChildContainer));
			ModuleChildContainer moduleChildContainer = (ModuleChildContainer)children[0].Entity;
			Assert.AreEqual(original.Name + "_en", moduleChildContainer.Identity);
			IEntitySource moduleChildContainerEntitySource =
				runner.CreateEntitySource(moduleChildContainer, null, null, null, true, null);
			IList<IEntitySource> childrenEntitySourcesOfModuleChildContainer =
				runner.TestForChildren(moduleChildContainer, moduleChildContainerEntitySource, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneChildInComponents()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();
			AddToComponents(original, "en", 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultApplicationID.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			Assert.IsNotNull(children[0]);
			Assert.IsInstanceOfType(children[0].Entity, typeof(ModuleChildContainer));
			ModuleChildContainer moduleChildContainer = (ModuleChildContainer)children[0].Entity;
			Assert.AreEqual(original.Name + "_en", moduleChildContainer.Identity);
			IEntitySource moduleChildContainerEntitySource =
				runner.CreateEntitySource(moduleChildContainer, null, null, null, true, null);
			IList<IEntitySource> childrenEntitySourcesOfModuleChildContainer =
				runner.TestForChildren(moduleChildContainer, moduleChildContainerEntitySource, 1);
			IEntitySource componentsContainer = runner.TestChild(
				moduleChildContainer.Children.ToList<object>(), 
				childrenEntitySourcesOfModuleChildContainer, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneChildInEndOfCampaign()
		{
			SpeechApplication original = CreateDefaultSpeechApplication();
			AddToEndOfCampaignMessage(original, "en", 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultApplicationID.ToString(),
				typeof(ApplicationEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			Assert.IsNotNull(children[0]);
			Assert.IsInstanceOfType(children[0].Entity, typeof(ModuleChildContainer));
			ModuleChildContainer moduleChildContainer = (ModuleChildContainer)children[0].Entity;
			Assert.AreEqual(ApplicationEntitySourceMaker.EndOfCampaignNamePrefix + "_en", moduleChildContainer.Identity);
			IEntitySource moduleChildContainerEntitySource =
				runner.CreateEntitySource(moduleChildContainer, null, null, null, true, null);
			IList<IEntitySource> childrenEntitySourcesOfModuleChildContainer =
				runner.TestForChildren(moduleChildContainer, moduleChildContainerEntitySource, 1);
			IEntitySource componentsContainer = runner.TestChild(
				moduleChildContainer.Children.ToList<object>(), 
				childrenEntitySourcesOfModuleChildContainer, 0);
		}
#endif
	}
}
