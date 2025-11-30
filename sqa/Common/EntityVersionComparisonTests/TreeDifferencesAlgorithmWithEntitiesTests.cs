using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class TreeDifferencesAlgorithmWithEntitiesTests
	{
		private void CheckTreeDifferenceResult(BaseTreeDifferenceResult result,
			Type treeDifferenceResultTypeExpected,
			string keyExpected,
			int propertiesExpected)
		{
			Assert.IsInstanceOfType(result, treeDifferenceResultTypeExpected);
			Assert.AreEqual(keyExpected, result.EntityDifferenceResult.Key);
			List<IDifferenceResult> propertyDifferenceResults = 
				result.EntityDifferenceResult.PropertyDifferenceResults;
			Assert.AreEqual(propertiesExpected, propertyDifferenceResults.Count);
		}

		private void CheckPropertyDifferenceResultDifferenceType(BaseTreeDifferenceResult result,
			int propertyIndex, 
			int propertyDifferenceCount, int differenceIndex,
			DifferenceType differenceTypeExpected)
		{
			List<IDifferenceResult> propertyDifferenceResults = 
			result.EntityDifferenceResult.PropertyDifferenceResults;
			Assert.IsInstanceOfType(propertyDifferenceResults[propertyIndex], typeof(IPropertyDifferenceResult));
			IPropertyDifferenceResult propDifferenceResult = (IPropertyDifferenceResult)propertyDifferenceResults[propertyIndex];
			Assert.AreEqual(propertyDifferenceCount, propDifferenceResult.Differences.Count);
			Assert.AreEqual(differenceTypeExpected,
				((IDifferenceTypeDifferenceResult)propDifferenceResult.Differences[differenceIndex]).DifferenceType);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void EmptyInputs()
		{
			EntityList original = new EntityList();
			EntityList revision = new EntityList();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);
		}

		/// <summary>
		/// The original and revision lists have one item and both reflect the identical
		/// entity.
		/// Expect 0 results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIdentical()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);
		}

		/// <summary>
		/// The original and revision lists have one item and both reflect the identical
		/// entity.
		/// Expect 1 entity results, where it describes NoChange.
		/// It has 3 property results, where each describes NoChange.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIdentical_IncludeNoChange()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			EntityDifferencesAlgorithm entityDiffAlgorithm = new EntityDifferencesAlgorithm();
			entityDiffAlgorithm.IncludeNoChangeInProperties = true;
			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(), entityDiffAlgorithm);
			algorithm.IncludeNoChangeInTrees = true;
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			Assert.IsNull(result0.ParentKey);
			CheckTreeDifferenceResult(result0,
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckTreeDifferenceResult(result0,
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckTreeDifferenceResult(result0,
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckPropertyDifferenceResultDifferenceType(result0,
				0, 1, 0, DifferenceType.Unchanged);
			CheckPropertyDifferenceResultDifferenceType(result0,
				1, 1, 0, DifferenceType.Unchanged);
			CheckPropertyDifferenceResultDifferenceType(result0,
				2, 1, 0, DifferenceType.Unchanged);
		}

		/// <summary>
		/// The original and revision lists have two items and both reflect the identical
		/// entity. Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 0 results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoIdentical()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);
		}

		/// <summary>
		/// The original and revision lists have 1 items, each with the same key.
		/// Their property values different.
		/// Expect 1 entity results, where it describes NoChange.
		/// It has 3 property results, where each describes Change.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoDifferentForAllProperties()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1AllDiffName));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);

			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);

			CheckPropertyDifferenceResultDifferenceType(result[0],
				0, 1, 0, DifferenceType.Changed);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				1, 1, 0, DifferenceType.Changed);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				2, 1, 0, DifferenceType.Changed);
		}

		/// <summary>
		/// The original and revision lists have two items and both reflect the identical
		/// entity. 
		/// Expect 1 entity results, where it describes NoChange.
		/// Each has 3 property results, where each describes Nochange.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoIdentical_IncludeNoChange()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			revision.Add(revisionNode2);

			EntityDifferencesAlgorithm entityDiffAlgorithm = new EntityDifferencesAlgorithm();
			entityDiffAlgorithm.IncludeNoChangeInProperties = true;
			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(), entityDiffAlgorithm);
			algorithm.IncludeNoChangeInTrees = true;
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				3);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				0, 1, 0, DifferenceType.Unchanged);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				1, 1, 0, DifferenceType.Unchanged);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				2, 1, 0, DifferenceType.Unchanged);

			CheckTreeDifferenceResult(result[1],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				3);
			CheckTreeDifferenceResult(result[1],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				3);
			CheckTreeDifferenceResult(result[1],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				3);
			CheckPropertyDifferenceResultDifferenceType(result[1],
				0, 1, 0, DifferenceType.Unchanged);
			CheckPropertyDifferenceResultDifferenceType(result[1],
				1, 1, 0, DifferenceType.Unchanged);
			CheckPropertyDifferenceResultDifferenceType(result[1],
				2, 1, 0, DifferenceType.Unchanged);
		}



		/// <summary>
		/// The original and revision lists have two items. 
		/// Expect 1 entity results, where it describes NoChange.
		/// It has 3 property results, where each describes Change.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneSameOneDifferentForAllProperties()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2AllDiffName));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				3);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				3);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				3);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				0, 1, 0, DifferenceType.Changed);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				1, 1, 0, DifferenceType.Changed);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				2, 1, 0, DifferenceType.Changed);
		}

		/// <summary>
		/// The original has an item. The revision has none.
		/// Expect 1 entity results, where it describes Deleted.
		/// It has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDeleted()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityList revision = new EntityList();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(DeletionTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);
		}

		/// <summary>
		/// The original has none. The revision has one.
		/// Expect 1 entity results, where it describes Addition.
		/// It has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneAdded()
		{
			EntityList original = new EntityList();
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(AdditionTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);

		}


		/// <summary>
		/// The original has two items. The revision has the same two items in reverse order.
		/// "One", "Two" -> "Two" (no change), "One" (moved)
		/// Expect 2 entity results, where one is MoveFrom and the other MoveTo.
		/// Each has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoMoveFirstToSecond()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			revision.Add(revisionNode2);
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(MoveFromTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);
			CheckTreeDifferenceResult(result[1],
				typeof(MoveToTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);

		}

		/// <summary>
		/// The original has two items. The revision has the same two items in reverse order.
		/// "One", "Two" -> "Two" (no change), "One" (moved)
		/// Expect 3 entity results: MoveFrom, NoChange, and MoveTo.
		/// Each has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoMoveFirstToSecond_IncludeNoChangeInTree()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			revision.Add(revisionNode2);
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			algorithm.IncludeNoChangeInTrees = true;
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(3, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(MoveFromTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);
			CheckTreeDifferenceResult(result[1],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				0);
			CheckTreeDifferenceResult(result[2],
				typeof(MoveToTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);

		}

		/// <summary>
		/// The original has two items. The revision has the same two items in reverse order.
		/// "One", "Two" -> "Two" (no change), "One" (moved)
		/// Entity 1 will be changed in 1 property.
		/// Expect 2 entity results: MoveFrom, MoveTo
		/// MoveTo has 1 property change.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoMoveFirstToSecond_ChangeFirst()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			revision.Add(revisionNode2);
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1OneDiffName));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(MoveFromTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);
			CheckTreeDifferenceResult(result[1],
				typeof(MoveToTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				1);
			CheckPropertyDifferenceResultDifferenceType(result[1],
				0, 1, 0, DifferenceType.Changed);

		}

		/// <summary>
		/// The original has two items. The revision has the same two items in reverse order.
		/// "One", "Two" -> "Two" (no change), "One" (moved)
		/// Entity 2 will be changed in 1 property.
		/// Expect 2 entity results, where one is MoveFrom and the other MoveTo.
		/// Each has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoMoveFirstToSecond_ChangeSecond()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2OneDiffName));
			revision.Add(revisionNode2);
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(3, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(MoveFromTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);
			CheckTreeDifferenceResult(result[1],
				typeof(NoChangeTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource2Key,
				1);
			CheckPropertyDifferenceResultDifferenceType(result[1],
				0, 1, 0, DifferenceType.Changed);
			CheckTreeDifferenceResult(result[2],
				typeof(MoveToTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);

		}

		/// <summary>
		/// The original has two entities in the list. 
		/// The revision has three with the first and last being the same as the original,
		/// while the middle was inserted.
		/// Expected: The middle is added. No change to the other two.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void InsertedBetweenToOthers()
		{
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);
			EntityNode revisionNodeInserted = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource3Name));
			revision.Add(revisionNodeInserted);
			EntityNode revisionNode2 = new EntityNode(
				CreateEntityListRunner.Default.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(AdditionTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource3Key,
				0);
		}

	}
}
