using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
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
	public class ConditionBlockTests
	{
//--- support functions --------------------------------------
		public ConditionBlockTests()
		{

		}

		private ConditionBlock CreateDefaultConditionBlock(
			string conditionVariable = _defaultConditionVariable,
			ConditionOperator conditionOperator = _defaultConditionOperator)
		{
			Guid id = Guid.NewGuid();
			ConditionBlock conditionBlock = new ConditionBlock() { ID = id };
			ConditionExpression conditionExpression = new ConditionExpression(conditionVariable, conditionOperator);
			conditionBlock.Condition = conditionExpression;
			return conditionBlock;
		}
		const string _defaultConditionVariable = "VARIABLE";
		const ConditionOperator _defaultConditionOperator = ConditionOperator.EMPTY;



		/// <summary>
		/// Creates Note components and adds them to the children list.
		/// </summary>
		/// <param name="children"></param>
		/// <param name="numberToAdd"></param>
		private void AddChildNotes(ConditionBlock conditionBlock, int numberToAdd)
		{
			if (conditionBlock.ConditionContents == null)
				conditionBlock.ConditionContents = new List<ModuleComponent>();
			for (int i = 0; i < numberToAdd; i++)
			{
				Note note = new Note(_noteTextPrefix + (i + 1).ToString());
				note.ID = Guid.NewGuid();
				conditionBlock.ConditionContents.Add(note);
			}
		}
		private string _noteTextPrefix = "Note";


//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			ConditionBlock conditionBlock = CreateDefaultConditionBlock();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(
				conditionBlock, conditionBlock.ID.ToString(), null, null, true);
			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(EntityDifferenceDetector), 1);
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ConditionBlock.Condition), conditionBlock.Condition,
				typeof(EntityPropertyValueDifferenceDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ConfirmPropertySources()
		{
			ConditionBlock original = CreateDefaultConditionBlock();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityDetector(entitySource, 
				typeof(EntitySimilarityDetector), 1);
			runner.TestPropertySimilaritySource(entitySource, 
				nameof(ConditionBlock.Condition), original.Condition,
				typeof(EntityPropertyValueSimilarityDetector));

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_ConditionExpression()
		{
			ConditionBlock original = CreateDefaultConditionBlock();
			ConditionBlock revision = CreateDefaultConditionBlock();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 100);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Condition), 100);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_ConditionExpression_Variable()
		{
			ConditionBlock original = CreateDefaultConditionBlock();
			ConditionBlock revision = CreateDefaultConditionBlock(_defaultConditionVariable + "2");

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 0);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Condition), 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_ConditionExpression_Operator()
		{
			ConditionBlock original = CreateDefaultConditionBlock(_defaultConditionVariable, ConditionOperator.EMPTY);
			ConditionBlock revision = CreateDefaultConditionBlock(_defaultConditionVariable, ConditionOperator.ISCLOSED);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 0);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Condition), 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_ConditionExpression_Values()
		{
			ConditionBlock original = CreateDefaultConditionBlock();
			ConditionBlock revision = CreateDefaultConditionBlock();
			((ConditionExpression)original.Condition).ConditionValues = new List<string>() { "VALUE1" };
			((ConditionExpression)revision.Condition).ConditionValues = new List<string>() { "VALUE2" };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString(), null, null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString(), null, null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 0);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Condition), 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NullChildren()
		{
			ConditionBlock original = CreateDefaultConditionBlock();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_ZeroChildren()
		{
			ConditionBlock original = CreateDefaultConditionBlock();
			original.ConditionContents = new List<ModuleComponent>();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_WithOneNote()
		{
			ConditionBlock original = CreateDefaultConditionBlock();
			AddChildNotes(original, 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			runner.TestChild(original.ConditionContents.ToList<object>(), children, 0, 
				original.ConditionContents[0].ID.ToString());
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NestedConditionBlockWithOneNote()
		{
			ConditionBlock original = CreateDefaultConditionBlock();
			original.ConditionContents = new List<ModuleComponent>();

			ConditionBlock nestedConditionBlock = CreateDefaultConditionBlock();
			AddChildNotes(nestedConditionBlock, 1);
			original.ConditionContents.Add(nestedConditionBlock);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				null, null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			IEntitySource nestedEntitySource = 
				runner.TestChild(original.ConditionContents.ToList<object>(), children, 0, original.ConditionContents[0].ID.ToString());

			IList<IEntitySource> childrenOfNestedEntitySource = runner.TestForChildren(nestedConditionBlock,
				nestedEntitySource, 1);
			runner.TestChild(nestedConditionBlock.ConditionContents.ToList<object>(), childrenOfNestedEntitySource, 0,
				nestedConditionBlock.ConditionContents[0].ID.ToString());
		}


	}
}
