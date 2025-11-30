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
	public class FlowModuleTests
	{

//--- support functions --------------------------------------
		public FlowModuleTests()
		{
			_defaultTags = new Dictionary<string, string>();
			_defaultVoiceTalents = new Dictionary<string, string>();

			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			_expectedDefaultTags = tdd.PrepareValue(_defaultTags);
		}

		private FlowModule CreateDefaultFlowModule()
		{
			FlowModule module = new FlowModule(FlowModule.DefaultName, _defaultModuleID, null);
			return module;
		}

		private int _defaultModuleID = 100;
		private Dictionary<string, string> _defaultTags;
		private Dictionary<string, string> _defaultVoiceTalents;
		private object _expectedDefaultTags;

		private void AddToComponents(FlowModule module, int numberToAdd)
		{
			if (module.Components == null)
				module.Components = new List<ModuleComponent>();
			AddChildNotes(module.Components, numberToAdd);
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
			FlowModule original = CreateDefaultFlowModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(EntityDifferenceDetector), 2);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(FlowModule.Name), FlowModule.DefaultName,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource,
				nameof(FlowModule.ModuleTags), original.ModuleTags,
				typeof(TagsDifferenceDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			FlowModule original = CreateDefaultFlowModule();
			FlowModule revision = CreateDefaultFlowModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(FlowModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Name()
		{
			FlowModule original = CreateDefaultFlowModule();
			FlowModule revision = CreateDefaultFlowModule();
			revision.Name = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(FlowModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(FlowModule.Name), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				FlowModule.DefaultName, _textDifference, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleTags()
		{
			FlowModule original = CreateDefaultFlowModule();
			original.ModuleTags.Add("abc", "");
			FlowModule revision = CreateDefaultFlowModule();
			revision.ModuleTags.Add(_textDifference, _textDifference);
			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			object expectedOriginalModuleTags = tdd.PrepareValue(original.ModuleTags);
			object expectedRevisionModuleTags = tdd.PrepareValue(revision.ModuleTags);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(FlowModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(FlowModule.ModuleTags), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				expectedOriginalModuleTags, expectedRevisionModuleTags, DifferenceType.Changed);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ConfirmPropertySources()
		{
			FlowModule original = CreateDefaultFlowModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);
			runner.TestEntitySimilarityDetector(originalEntitySource, 
				typeof(EntitySimilarityDetector), 2);
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(FlowModule.Name), FlowModule.DefaultName,
				typeof(EnumeratedStringSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource,
				nameof(FlowModule.ModuleTags), original.ModuleTags,
				typeof(TagsSimilarityDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_Identical()
		{
			FlowModule original = CreateDefaultFlowModule();
			FlowModule revision = CreateDefaultFlowModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(FlowModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentName()
		{
			FlowModule original = CreateDefaultFlowModule();
			FlowModule revision = CreateDefaultFlowModule();
			revision.Name = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(FlowModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(FlowModule.Name), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(FlowModule.ModuleTags), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentModuleTags()
		{
			FlowModule original = CreateDefaultFlowModule();
			original.ModuleTags.Add("abc", "");
			FlowModule revision = CreateDefaultFlowModule();
			revision.ModuleTags.Add(_textDifference, _textDifference);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(FlowModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(FlowModule.Name), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(FlowModule.ModuleTags), EntitySimilarityAlgorithm.NoMatch);

		}

		/// <summary>
		/// Children of Components property doesn't impact similarities.
		/// </summary>
		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_Identical_AddNotesToComponents()
		{
			FlowModule original = CreateDefaultFlowModule();
			FlowModule revision = CreateDefaultFlowModule();
			AddToComponents(revision, 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(
				original, original.ModuleId.ToString(), 
				typeof(FlowModuleEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(
				revision, revision.ModuleId.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);

		}



		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NoChildren()
		{
			FlowModule original = CreateDefaultFlowModule();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultModuleID.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);

			List<object> mtncs = new List<object>();
			ModuleTreeNodeContainer contentView = new ModuleTreeNodeContainer(original,
				ModuleEntitySourceMaker.ContentViewContainerName, null,
				new List<ModuleComponent>());
			mtncs.Add(contentView);

			string key = ModuleTreeNodeContainer.CreateKey(original, contentView.Identity);
			runner.TestChild(mtncs, children, 0, key);


		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneChildInComponents()
		{
			FlowModule original = CreateDefaultFlowModule();
			AddToComponents(original, 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, _defaultModuleID.ToString(),
				typeof(FlowModuleEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);

			List<object> mtncs = new List<object>();
			ModuleTreeNodeContainer contentView = new ModuleTreeNodeContainer(original,
				ModuleEntitySourceMaker.ContentViewContainerName, null,
				new List<ModuleComponent>());
			contentView.AddChild(new Note());
			mtncs.Add(contentView);

			string key = ModuleTreeNodeContainer.CreateKey(original, contentView.Identity);
			runner.TestChild(mtncs, children, 0, key);

		}


	}
}
