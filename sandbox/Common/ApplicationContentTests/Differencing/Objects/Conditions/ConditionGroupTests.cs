using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.Conditions
{
	[TestClass]
	public class ConditionGroupTests
	{

//--- support functions --------------------------------------
		public ConditionGroupTests()
		{

		}

		private ConditionGroup CreateDefaultConditionGroup(ConditionConjunction conjunction = ConditionConjunction.AND)
		{
			Guid id = Guid.NewGuid();
			ConditionGroup conditionBlock = new ConditionGroup();
			conditionBlock.ConditionConjunction = conjunction;
			return conditionBlock;
		}



		/// <summary>
		/// Creates ConditionExpression components and adds them to the children list.
		/// </summary>
		/// <param name="children"></param>
		/// <param name="numberToAdd"></param>
		private void AddChildConditionExpressions(ConditionGroup conditionGroup, int numberToAdd)
		{
			if (conditionGroup.Conditions == null)
				conditionGroup.Conditions = new List<Condition>();
			for (int i = 0; i < numberToAdd; i++)
			{
				ConditionExpression note = new ConditionExpression(
					_conditionVariableTextPrefix + (i + 1).ToString(), _defaultConditionOperator);
				conditionGroup.Conditions.Add(note);
			}
		}
		const string _defaultConditionVariable = "VARIABLE";
		private string _conditionVariableTextPrefix = _defaultConditionVariable;
		const ConditionOperator _defaultConditionOperator = ConditionOperator.EMPTY;


//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmSourceProperties()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(ConditionGroupEntityDifferenceDetector), 1);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(ConditionGroup.ConditionConjunction), ConditionConjunction.AND,
				typeof(EnumeratedTypeDifferenceDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.AND);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var childrenOfRootResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.Conditions), 0);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionConjunction()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.OR);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 2);

			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.ConditionConjunction), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionConjunction.AND), 
				Convert.ToInt32(ConditionConjunction.OR), 
				DifferenceType.Changed);

			var prop2DifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.Conditions), 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_WithChildExpression()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionExpression originalExpression = new ConditionExpression("VALUE", ConditionOperator.EMPTY);
			original.Conditions.Add(originalExpression);
			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionExpression revisionExpression = new ConditionExpression("VALUE", ConditionOperator.EMPTY);
			revision.Conditions.Add(revisionExpression);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var childrenOfRootResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.Conditions), 1);

			Assert.AreEqual(1, childrenOfRootResult.Differences.Count);
			Assert.IsInstanceOfType(childrenOfRootResult.Differences[0], typeof(NoChangeTreeDifferenceResult));
			NoChangeTreeDifferenceResult expressionChild = (NoChangeTreeDifferenceResult)childrenOfRootResult.Differences[0];
			Assert.IsNotNull(expressionChild.EntityDifferenceResult);
			Assert.AreEqual(typeof(ConditionExpression).Name, expressionChild.EntityDifferenceResult.EntityName);
			Assert.AreEqual(ConditionGroupEntitySourceMaker.RootKeyName + ".Group.VALUE",
				expressionChild.EntityDifferenceResult.Key);
			Assert.IsFalse(expressionChild.EntityDifferenceResult.HasPropertyChanges);
			Assert.AreEqual(0, expressionChild.EntityDifferenceResult.PropertyDifferenceResults.Count);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_IncludeNoChange()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.AND);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				true, 2);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.ConditionConjunction), 1);

			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionConjunction.AND), 
				Convert.ToInt32(ConditionConjunction.AND), 
				DifferenceType.Unchanged);
			var prop2DifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.Conditions), 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_WithChildExpression()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionExpression originalExpression = new ConditionExpression("VALUE", ConditionOperator.EMPTY);
			original.Conditions.Add(originalExpression);
			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionExpression revisionExpression = new ConditionExpression("VALUE", ConditionOperator.IS);
			revision.Conditions.Add(revisionExpression);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			Assert.IsNotNull(differences);
			Assert.AreEqual(1, differences.Count);

			var childrenOfRootResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.Conditions), 1);

			Assert.AreEqual(1, childrenOfRootResult.Differences.Count);
			Assert.IsInstanceOfType(childrenOfRootResult.Differences[0], typeof(NoChangeTreeDifferenceResult));
			NoChangeTreeDifferenceResult expressionChild = (NoChangeTreeDifferenceResult)childrenOfRootResult.Differences[0];
			Assert.IsNotNull(expressionChild.EntityDifferenceResult);
			Assert.AreEqual(typeof(ConditionExpression).Name, expressionChild.EntityDifferenceResult.EntityName);
			Assert.AreEqual(ConditionGroupEntitySourceMaker.RootKeyName + ".Group.VALUE",
				expressionChild.EntityDifferenceResult.Key);
			Assert.IsTrue(expressionChild.EntityDifferenceResult.HasPropertyChanges);
			Assert.AreEqual(2, expressionChild.EntityDifferenceResult.PropertyDifferenceResults.Count);

			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				expressionChild.EntityDifferenceResult.PropertyDifferenceResults, nameof(ConditionExpression.ConditionOperator), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionOperator.EMPTY), 
				Convert.ToInt32(ConditionOperator.IS), 
				DifferenceType.Changed);

			var prop2DifferenceResult = runner.FindPropertyDifferenceResult(
				expressionChild.EntityDifferenceResult.PropertyDifferenceResults, nameof(ConditionExpression.ConditionValues), 1);
			runner.CheckPropertyDifferenceResultChild(prop2DifferenceResult, 0,
				typeof(ListOfTDifferenceResult<string>), 
				null, 
				new List<string>(), 
				DifferenceType.Added,
				(sourceValue, resultValue) => {
					if (sourceValue == null)
						return resultValue == null;
					return ((IList<string>)sourceValue).Count == ((IList<string>)resultValue).Count;
				}
				);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_WithChildExpressionChildGroupGrandchildExpression()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionExpression originalExpression = new ConditionExpression("VALUE", ConditionOperator.EMPTY);
			original.Conditions.Add(originalExpression);
			ConditionGroup originalChildGroup = CreateDefaultConditionGroup(ConditionConjunction.OR);
			original.Conditions.Add(originalChildGroup);
			ConditionExpression originalChildGroupExpression = new ConditionExpression("CHILD", ConditionOperator.GREATERTHAN, "V1");
			originalChildGroup.Conditions.Add(originalChildGroupExpression);

			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionExpression revisionExpression = new ConditionExpression("VALUE", ConditionOperator.EMPTY);
			revision.Conditions.Add(revisionExpression);
			ConditionGroup revisionChildGroup = CreateDefaultConditionGroup(ConditionConjunction.AND);	// different
			revision.Conditions.Add(revisionChildGroup);
			ConditionExpression revisionChildGroupExpression = new ConditionExpression("CHILD", ConditionOperator.GREATERTHAN, "V2");	//ConditionValue is different
			revisionChildGroup.Conditions.Add(revisionChildGroupExpression);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group", typeof(ConditionGroupEntitySourceMaker), null, true);
			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			Assert.IsNotNull(differences);
			Assert.AreEqual(1, differences.Count);

			var childrenOfRootResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionGroup.Conditions), 2);

//			Assert.AreEqual(2, childrenOfRootResult.Differences.Count);
			Assert.IsInstanceOfType(childrenOfRootResult.Differences[0], typeof(NoChangeTreeDifferenceResult));
			NoChangeTreeDifferenceResult noChangeTreeDiffResult = (NoChangeTreeDifferenceResult)childrenOfRootResult.Differences[0];
			Assert.AreEqual(typeof(ConditionExpression).Name, noChangeTreeDiffResult.EntityDifferenceResult.EntityName);
			Assert.AreEqual(ConditionGroupEntitySourceMaker.RootKeyName + ".Group.VALUE", noChangeTreeDiffResult.EntityDifferenceResult.Key);

			Assert.IsInstanceOfType(childrenOfRootResult.Differences[1], typeof(NoChangeTreeDifferenceResult));
			NoChangeTreeDifferenceResult groupChild = (NoChangeTreeDifferenceResult)childrenOfRootResult.Differences[1];
			Assert.IsNotNull(groupChild.EntityDifferenceResult);
			Assert.AreEqual(typeof(ConditionGroup).Name, groupChild.EntityDifferenceResult.EntityName);
			Assert.AreEqual(ConditionGroupEntitySourceMaker.RootKeyName + ".Group.Group",
				groupChild.EntityDifferenceResult.Key);
			Assert.IsTrue(groupChild.EntityDifferenceResult.HasPropertyChanges);
			Assert.AreEqual(1, groupChild.EntityDifferenceResult.PropertyDifferenceResults.Count);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				groupChild.EntityDifferenceResult.PropertyDifferenceResults, nameof(ConditionGroup.ConditionConjunction), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionConjunction.OR), 
				Convert.ToInt32(ConditionConjunction.AND), 
				DifferenceType.Changed);

			EntityWithChildrenDifferenceResult childrenOfGroupChild =
				(EntityWithChildrenDifferenceResult)groupChild.EntityDifferenceResult;
			Assert.AreEqual(1, childrenOfGroupChild.ChildrenDifferenceResults.Count);
			Assert.IsInstanceOfType(childrenOfGroupChild.ChildrenDifferenceResults[0], typeof(NoChangeTreeDifferenceResult));
			Assert.AreEqual(typeof(ConditionExpression).Name, childrenOfGroupChild.ChildrenDifferenceResults[0].EntityDifferenceResult.EntityName);
			Assert.AreEqual(ConditionGroupEntitySourceMaker.RootKeyName + ".Group.Group.CHILD", childrenOfGroupChild.ChildrenDifferenceResults[0].EntityDifferenceResult.Key);

			//var propDifferenceResult = runner.FindPropertyDifferenceResult(
			//	expressionChild.EntityDifferenceResult.PropertyDifferenceResults, nameof(ConditionExpression.ConditionOperator), 1);
			//runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
			//	typeof(EnumeratedTypeDifferenceResult), 
			//	Convert.ToInt32(ConditionOperator.EMPTY), 
			//	Convert.ToInt32(ConditionOperator.IS), 
			//	DifferenceType.Changed);
		}
#if false // at the moment, Similarity comparison is not setup. But this should be preserved for when it is
		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ConfirmSourceProperties()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName, typeof(ConditionGroupEntitySourceMaker), null, true);
			runner.TestEntitySimilarityDetector(originalEntitySource, 
				typeof(EntitySimilarityDetector), 1);
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(ConditionGroup.ConditionConjunction), ConditionConjunction.AND,
				typeof(EnumeratedTypeSimilarityDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ExactMatch()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.AND);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName, typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName, typeof(ConditionGroupEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionGroup.ConditionConjunction),
				EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ConditionConjunction()
		{
			ConditionGroup original = CreateDefaultConditionGroup(ConditionConjunction.AND);
			ConditionGroup revision = CreateDefaultConditionGroup(ConditionConjunction.OR);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName, typeof(ConditionGroupEntitySourceMaker), null, true);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, 
				ConditionGroupEntitySourceMaker.RootKeyName, typeof(ConditionGroupEntitySourceMaker), null, true);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionGroup.ConditionConjunction),
				EntitySimilarityAlgorithm.NoMatch);
		}
#endif
		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NullChildren()
		{
			ConditionGroup original = CreateDefaultConditionGroup();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, 
				ConditionGroupEntitySourceMaker.RootKeyName + ".Group",
				typeof(ConditionGroupEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_ZeroChildren()
		{
			ConditionGroup original = CreateDefaultConditionGroup();
			original.Conditions = new List<Condition>();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(
				original, ConditionGroupEntitySourceMaker.RootKeyName + ".Group",
				typeof(ConditionGroupEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_WithOneNote()
		{
			ConditionGroup original = CreateDefaultConditionGroup();
			AddChildConditionExpressions(original, 1);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(
				original, ConditionGroupEntitySourceMaker.RootKeyName + ".Group",
				typeof(ConditionGroupEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			runner.TestChild(original.Conditions.ToList<object>(), children, 0, 
				null);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_NestedConditionGroupWithOneNote()
		{
			ConditionGroup original = CreateDefaultConditionGroup();
			original.Conditions = new List<Condition>();

			ConditionGroup nestedConditionGroup = CreateDefaultConditionGroup();
			AddChildConditionExpressions(nestedConditionGroup, 1);
			original.Conditions.Add(nestedConditionGroup);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(
				original, ConditionGroupEntitySourceMaker.RootKeyName + ".Group",
				typeof(ConditionGroupEntitySourceMaker), null, true);
			IList<IEntitySource> children = runner.TestForChildren(original, entitySource, 1);
			IEntitySource nestedEntitySource = 
				runner.TestChild(original.Conditions.ToList<object>(), children, 0, null);

			IList<IEntitySource> childrenOfNestedEntitySource = runner.TestForChildren(nestedConditionGroup,
				nestedEntitySource, 1);
			runner.TestChild(nestedConditionGroup.Conditions.ToList<object>(), childrenOfNestedEntitySource, 0,
				null);
		}


	}
}
