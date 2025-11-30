using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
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
	public class OutboundModuleTests
	{

//--- support functions --------------------------------------
		public OutboundModuleTests()
		{
			_defaultTags = new Dictionary<string, string>();
			_defaultVoiceTalents = new Dictionary<string, string>();

			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			_expectedDefaultTags = tdd.PrepareValue(_defaultTags);
		}

		private OutboundModule CreateDefaultOutboundModule()
		{
			OutboundModule module = new OutboundModule(OutboundModule.DefaultName, _defaultModuleID, null);
			return module;
		}

		private int _defaultModuleID = 100;
		private Dictionary<string, string> _defaultTags;
		private Dictionary<string, string> _defaultVoiceTalents;
		private object _expectedDefaultTags;

		private void AddToComponents(OutboundModule module, string languageCode, int numberToAdd)
		{
			if (module.Components == null)
				module.Components = new Dictionary<string, List<ModuleComponent>>();
			List<ModuleComponent> components;
			if (!module.Components.TryGetValue(languageCode, out components))
			{
				components = new List<ModuleComponent>();
				module.Components.Add(languageCode, components);
			}
			AddChildNotes(components, numberToAdd);
		}

		private void AddToAnsweringMachine(OutboundModule module, string languageCode, int numberToAdd)
		{
			if (module.AnsweringMachine == null)
				module.AnsweringMachine = new Dictionary<string, List<ModuleComponent>>();
			List<ModuleComponent> components;
			if (!module.AnsweringMachine.TryGetValue(languageCode, out components))
			{
				components = new List<ModuleComponent>();
				module.AnsweringMachine.Add(languageCode, components);
			}
			AddChildNotes(components, numberToAdd);
		}

		/// <summary>
		/// Creates Note components and adds them to the children list.
		/// </summary>
		/// <param name="children"></param>
		/// <param name="numberToAdd"></param>
		private void AddChildNotes(List<ModuleComponent> components, int numberToAdd)
		{
			for (int i = 0; i < numberToAdd; i++)
			{
				Note note = new Note(_noteTextPrefix + (i + 1).ToString());
				note.ID = Guid.NewGuid();
				components.Add(note);
			}
		}
		private string _noteTextPrefix = "Note";
		string _textDifference = "DIFFERENT";

//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			OutboundModule original = CreateDefaultOutboundModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(EntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(OutboundModule.Name), OutboundModule.DefaultName,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource,
				nameof(OutboundModule.ModuleTags), original.ModuleTags,
				typeof(TagsDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(OutboundModule.VoiceTalents), original.VoiceTalents,
				typeof(VoiceTalentsDifferenceDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			OutboundModule revision = CreateDefaultOutboundModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Name()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			OutboundModule revision = CreateDefaultOutboundModule();
			revision.Name = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(OutboundModule.Name), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				OutboundModule.DefaultName, _textDifference, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleTags()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			original.ModuleTags.Add("abc", "");
			OutboundModule revision = CreateDefaultOutboundModule();
			revision.ModuleTags.Add(_textDifference, _textDifference);
			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			object expectedOriginalModuleTags = tdd.PrepareValue(original.ModuleTags);
			object expectedRevisionModuleTags = tdd.PrepareValue(revision.ModuleTags);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(OutboundModule.ModuleTags), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				expectedOriginalModuleTags, expectedRevisionModuleTags, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_VoiceTalents()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			original.VoiceTalents.Add("abc", "");
			OutboundModule revision = CreateDefaultOutboundModule();
			revision.VoiceTalents.Add(_textDifference, _textDifference);
			VoiceTalentsDifferenceDetector tdd = new VoiceTalentsDifferenceDetector();
			object expectedOriginalVoiceTalents = tdd.PrepareValue(original.VoiceTalents);
			object expectedRevisionVoiceTalents = tdd.PrepareValue(revision.VoiceTalents);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(OutboundModule.VoiceTalents), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				expectedOriginalVoiceTalents, expectedRevisionVoiceTalents, DifferenceType.Changed);

		}

		/// <summary>
		/// Child components are not checked when testing EntityDifferences.
		/// They are when testing TreeDifferences, which isn't covered here.
		/// </summary>
		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_NoteAddedToComponents()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			OutboundModule revision = CreateDefaultOutboundModule();
			AddToComponents(revision, "en", 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ConfirmPropertySources()
		{
			OutboundModule original = CreateDefaultOutboundModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);
			runner.TestEntitySimilarityDetector(originalEntitySource, 
				typeof(EntitySimilarityDetector), 3);
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(OutboundModule.Name), OutboundModule.DefaultName,
				typeof(EnumeratedStringSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource,
				nameof(OutboundModule.ModuleTags), original.ModuleTags,
				typeof(TagsSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(OutboundModule.VoiceTalents), original.VoiceTalents,
				typeof(VoiceTalentsSimilarityDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_Identical()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			OutboundModule revision = CreateDefaultOutboundModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentName()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			OutboundModule revision = CreateDefaultOutboundModule();
			revision.Name = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.Name), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.ModuleTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.VoiceTalents), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentModuleTags()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			original.ModuleTags.Add("abc", "");
			OutboundModule revision = CreateDefaultOutboundModule();
			revision.ModuleTags.Add(_textDifference, _textDifference);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.Name), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.ModuleTags), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.VoiceTalents), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentVoiceTalents()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			original.VoiceTalents.Add("abc", "");
			OutboundModule revision = CreateDefaultOutboundModule();
			revision.VoiceTalents.Add(_textDifference, _textDifference);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.Name), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.ModuleTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(OutboundModule.VoiceTalents), EntitySimilarityAlgorithm.NoMatch);

		}

		/// <summary>
		/// Children of Components property doesn't impact similarities.
		/// </summary>
		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_Identical_AddNotesToComponents()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			OutboundModule revision = CreateDefaultOutboundModule();
			AddToComponents(revision, "en", 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);

		}



		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NoChildren()
		{
			OutboundModule original = CreateDefaultOutboundModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultModuleID.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 2);

			List<object> mtncs = new List<object>();
			ModuleTreeNodeContainer contentView = new ModuleTreeNodeContainer(original,
				ModuleEntitySourceMaker.ContentViewContainerName, ModuleEntitySourceMaker.DefaultLanguage,
				new List<ModuleComponent>());
			mtncs.Add(contentView);
			ModuleTreeNodeContainer answeringMachine = new ModuleTreeNodeContainer(original,
				OutboundModuleEntitySourceMaker.AnsweringMachineNameContainerName, ModuleEntitySourceMaker.DefaultLanguage,
				new List<ModuleComponent>());
			mtncs.Add(answeringMachine);

			string key = ModuleTreeNodeContainer.CreateKey(original, contentView.Identity);
			runner.TestChild(mtncs, children, 0, key);

			key = ModuleTreeNodeContainer.CreateKey(original, answeringMachine.Identity);
			runner.TestChild(mtncs, children, 1, key);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_ZeroChildInComponents_French()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			AddToComponents(original, "fr", 0);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultModuleID.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 2);

			List<object> mtncs = new List<object>();
			ModuleTreeNodeContainer contentView = new ModuleTreeNodeContainer(original,
				ModuleEntitySourceMaker.ContentViewContainerName, "fr",
				new List<ModuleComponent>());
			mtncs.Add(contentView);
			// AnsweringMachine will use the default language because it was not explicitly defined
			ModuleTreeNodeContainer answeringMachine = new ModuleTreeNodeContainer(original,
				OutboundModuleEntitySourceMaker.AnsweringMachineNameContainerName, ModuleEntitySourceMaker.DefaultLanguage,
				new List<ModuleComponent>());
			mtncs.Add(answeringMachine);

			string key = ModuleTreeNodeContainer.CreateKey(original, contentView.Identity);
			runner.TestChild(mtncs, children, 0, key);

			key = ModuleTreeNodeContainer.CreateKey(original, answeringMachine.Identity);
			runner.TestChild(mtncs, children, 1, key);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneChildInComponents()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			AddToComponents(original, "en", 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultModuleID.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 2);

			List<object> mtncs = new List<object>();
			ModuleTreeNodeContainer contentView = new ModuleTreeNodeContainer(original,
				ModuleEntitySourceMaker.ContentViewContainerName, ModuleEntitySourceMaker.DefaultLanguage,
				new List<ModuleComponent>());
			contentView.AddChild(new Note());
			mtncs.Add(contentView);
			ModuleTreeNodeContainer answeringMachine = new ModuleTreeNodeContainer(original,
				OutboundModuleEntitySourceMaker.AnsweringMachineNameContainerName, ModuleEntitySourceMaker.DefaultLanguage,
				new List<ModuleComponent>());
			mtncs.Add(answeringMachine);

			string key = ModuleTreeNodeContainer.CreateKey(original, contentView.Identity);
			runner.TestChild(mtncs, children, 0, key);

			key = ModuleTreeNodeContainer.CreateKey(original, answeringMachine.Identity);
			runner.TestChild(mtncs, children, 1, key);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneChildInEndOfCampaign()
		{
			OutboundModule original = CreateDefaultOutboundModule();
			AddToAnsweringMachine(original, "en", 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultModuleID.ToString(),
				typeof(OutboundModuleEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 2);

			List<object> mtncs = new List<object>();
			ModuleTreeNodeContainer contentView = new ModuleTreeNodeContainer(original,
				ModuleEntitySourceMaker.ContentViewContainerName, ModuleEntitySourceMaker.DefaultLanguage,
				new List<ModuleComponent>());
			mtncs.Add(contentView);
			ModuleTreeNodeContainer answeringMachine = new ModuleTreeNodeContainer(original,
				OutboundModuleEntitySourceMaker.AnsweringMachineNameContainerName, ModuleEntitySourceMaker.DefaultLanguage,
				new List<ModuleComponent>());
			answeringMachine.AddChild(new Note());
			mtncs.Add(answeringMachine);

			string key = ModuleTreeNodeContainer.CreateKey(original, contentView.Identity);
			runner.TestChild(mtncs, children, 0, key);

			key = ModuleTreeNodeContainer.CreateKey(original, answeringMachine.Identity);
			runner.TestChild(mtncs, children, 1, key);		}

	}
}
