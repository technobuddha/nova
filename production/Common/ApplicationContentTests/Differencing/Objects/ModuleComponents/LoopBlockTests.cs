using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.ModuleComponents
{
	[TestClass]
	public class LoopBlockTests
	{
//--- support functions --------------------------------------
		public LoopBlockTests()
		{

		}

		private LoopBlock CreateDefaultLoopBlock(LoopType loopType)
		{
			Guid id = Guid.NewGuid();
			LoopBlock loopBlock = new LoopBlock() { ID = id };
			loopBlock.LoopType = loopType;
			loopBlock.LoopCount = _defaultCount;
			loopBlock.LoopTime = _defaultTime;
			return loopBlock;
		}
		int _defaultCount = 1;
		string _defaultTime = "10:20";



		/// <summary>
		/// Creates Note components and adds them to the children list.
		/// </summary>
		/// <param name="children"></param>
		/// <param name="numberToAdd"></param>
		private void AddChildNotes(LoopBlock loopBlock, int numberToAdd)
		{
			if (loopBlock.LoopContents == null)
				loopBlock.LoopContents = new List<ModuleComponent>();
			for (int i = 0; i < numberToAdd; i++)
			{
				Note note = new Note(_noteTextPrefix + (i + 1).ToString());
				note.ID = Guid.NewGuid();
				loopBlock.LoopContents.Add(note);
			}
		}
		private string _noteTextPrefix = "Note";


//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			LoopBlock loopBlock = CreateDefaultLoopBlock(LoopType.CountBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(loopBlock, loopBlock.ID.ToString(), null, null, true);
			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(LoopBlock.LoopType), LoopType.CountBased,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(LoopBlock.LoopCount), _defaultCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(LoopBlock.LoopTime), _defaultTime,
				typeof(EnumeratedStringDifferenceDetector));

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_LoopTypeCountBased()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.CountBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_LoopTypeCountBased_TimeDifferencesAreIgnored()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.CountBased);
			revision.LoopTime = "12:25";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_LoopTypeCountBased_IncludeNoChange()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.CountBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				true, 2);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(LoopType.CountBased), Convert.ToInt32(LoopType.CountBased), 
				DifferenceType.Unchanged);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), _defaultCount, _defaultCount, 
				DifferenceType.Unchanged);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_LoopTypeTimeBased()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.TimeBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

	}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_LoopTypeTimeBased_CountDifferencesAreIgnored()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.TimeBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);
			revision.LoopCount = revision.LoopCount + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_LoopTypeTimeBased_IncludeNoChange()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.TimeBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				true, 2);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(LoopType.TimeBased), Convert.ToInt32(LoopType.TimeBased),
				DifferenceType.Unchanged);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopTime), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), _defaultTime, _defaultTime, 
				DifferenceType.Unchanged);

		}



		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_LoopTypeCountBased_DifferentCount()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.CountBased);
			revision.LoopCount = revision.LoopCount + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);
			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), original.LoopCount, revision.LoopCount, 
				DifferenceType.Changed);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_LoopType()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 3);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(LoopType.CountBased), Convert.ToInt32(LoopType.TimeBased), 
				DifferenceType.Changed);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), _defaultCount, 0, 
				DifferenceType.Removed);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopTime), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), "", _defaultTime, 
				DifferenceType.Added);

		}

		
		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_LoopTypeTimeBased_DifferentTime()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.TimeBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);
			revision.LoopTime = "12:25";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopTime), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), _defaultTime, revision.LoopTime, 
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_AllProperties()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);
			original.LoopCount = original.LoopCount + 100;
			revision.LoopTime = "12:25";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 3);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(LoopType.CountBased), Convert.ToInt32(LoopType.TimeBased), 
				DifferenceType.Changed);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), original.LoopCount, 0,
				DifferenceType.Removed);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopTime), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), "", revision.LoopTime, 
				DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ConfirmPropertySources()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityDetector(entitySource, 
				typeof(LoopBlockEntitySimilarityDetector), 3);
			runner.TestPropertySimilaritySource(entitySource, 
				nameof(LoopBlock.LoopType), LoopType.CountBased,
				typeof(EnumeratedTypeSimilarityDetector));
			runner.TestPropertySimilaritySource(entitySource, 
				nameof(LoopBlock.LoopCount), _defaultCount,
				typeof(IntegerSimilarityDetector));
			runner.TestPropertySimilaritySource(entitySource, 
				nameof(LoopBlock.LoopTime), _defaultTime,
				typeof(EnumeratedStringSimilarityDetector));

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_LoopTypeCountBased()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.CountBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopTime), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_LoopTypeTimeBased()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.TimeBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopTime), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_LoopType()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopType), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopTime), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_LoopCount()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.CountBased);
			revision.LoopCount = revision.LoopCount + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopCount), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopTime), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_LoopTime()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.TimeBased);
			LoopBlock revision = CreateDefaultLoopBlock(LoopType.TimeBased);
			revision.LoopTime = "12:25";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(LoopBlock.LoopTime), EntitySimilarityAlgorithm.NoMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NullChildren()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_ZeroChildren()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			original.LoopContents = new List<ModuleComponent>();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_WithOneNote()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			AddChildNotes(original, 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			runner.TestChild(original.LoopContents.ToList<object>(), children, 0, original.LoopContents[0].ID.ToString());
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NestedLoopBlockWithOneNote()
		{
			LoopBlock original = CreateDefaultLoopBlock(LoopType.CountBased);
			original.LoopContents = new List<ModuleComponent>();

			LoopBlock nestedLoopBlock = CreateDefaultLoopBlock(LoopType.CountBased);
			AddChildNotes(nestedLoopBlock, 1);
			original.LoopContents.Add(nestedLoopBlock);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			IEntitySource nestedEntitySource = 
				runner.TestChild(original.LoopContents.ToList<object>(), children, 0, original.LoopContents[0].ID.ToString());

			IList<IEntitySource> childrenOfNestedEntitySource = runner.TestForChildren(nestedLoopBlock,
				nestedEntitySource, 1);
			runner.TestChild(nestedLoopBlock.LoopContents.ToList<object>(), childrenOfNestedEntitySource, 0,
				nestedLoopBlock.LoopContents[0].ID.ToString());
		}


	}
}
