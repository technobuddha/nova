using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{

	/// <summary>
	/// All tests include EntitySimilarityAlgorithm added to 
	/// TreeDifferencesAlgorithm.
	/// </summary>
	[TestClass]
	public class TreeDifferencesAlgorithmWithEntitySimilarityTests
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

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), new EntitySimilarityAlgorithm());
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
			CreateEntityListRunner runner = new CreateEntityListRunner(false);
			runner.SupportsEntitySimilarities = true;
			runner.DefaultSources();
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), new EntitySimilarityAlgorithm());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);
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
			CreateEntityListRunner runner = new CreateEntityListRunner(false);
			runner.SupportsEntitySimilarities = true;
			runner.DefaultSources();
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource2Name));
			original.Add(originalNode2);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource2AllDiffName));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), new EntitySimilarityAlgorithm());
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
			CreateEntityListRunner runner = new CreateEntityListRunner(false);
			runner.SupportsEntitySimilarities = true;
			runner.DefaultSources();
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			original.Add(originalNode);
			EntityList revision = new EntityList();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), new EntitySimilarityAlgorithm());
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
			CreateEntityListRunner runner = new CreateEntityListRunner(false);
			runner.SupportsEntitySimilarities = true;
			runner.DefaultSources();
			EntityList original = new EntityList();
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				runner.GetEntitySource(CreateEntityListRunner.DefaultSource1Name));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), new EntitySimilarityAlgorithm());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(AdditionTreeDifferenceResult),
				CreateEntityListRunner.DefaultSource1Key,
				0);

		}
#if true
		/// <summary>
		/// The original has an item. The revision has a different one
		/// but is similar enough to trigger EntitySimilarityAlgorithm.
		/// Expect 1 entity results, where it describes NoChange.
		/// It has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneRemoveOneAddedSimilarityTest_IdenticalValues()
		{
			CreateEntityListRunner runner = new CreateEntityListRunner(false);
			runner.SupportsEntitySimilarities = true;
			runner.DefaultSources();

			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				runner.CreateOneStringProperty("OriginalKey", "abc"));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				runner.CreateOneStringProperty("RevisionKey", "abc"));
			revision.Add(revisionNode);

			EntitySimilarityAlgorithm entitySimilarityAlgorithm = new EntitySimilarityAlgorithm();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), entitySimilarityAlgorithm);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				"RevisionKey",
				0);
		}

		/// <summary>
		/// The original has an item. The revision has a different one
		/// but is similar enough to trigger EntitySimilarityAlgorithm.
		/// Expect 1 entity results, where it describes NoChange.
		/// It has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneRemoveOneAddedSimilarityTest_SimilarValues()
		{
			CreateEntityListRunner runner = new CreateEntityListRunner(false);
			runner.SupportsEntitySimilarities = true;
			runner.DefaultSources();

			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				runner.CreateOneStringProperty("OriginalKey", "abc"));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				runner.CreateOneStringProperty("RevisionKey", " abc "));
			revision.Add(revisionNode);

			EntitySimilarityAlgorithm entitySimilarityAlgorithm = new EntitySimilarityAlgorithm();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), entitySimilarityAlgorithm);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(NoChangeTreeDifferenceResult),
				"RevisionKey",
				1);
			CheckPropertyDifferenceResultDifferenceType(result[0],
				0, 1, 0, DifferenceType.Changed);
		}

		/// <summary>
		/// The original has an item. The revision has a different one
		/// and is different enough to NOT trigger EntitySimilarityAlgorithm.
		/// Expect 2 entity results, Deletion and Addition.
		/// Each has 0 property results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneRemoveOneAddedSimilarityTest_DifferentValues()
		{
			CreateEntityListRunner runner = new CreateEntityListRunner(false);
			runner.SupportsEntitySimilarities = true;
			runner.DefaultSources();

			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(
				runner.CreateOneStringProperty("OriginalKey", "abc"));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(
				runner.CreateOneStringProperty("RevisionKey", "zyx"));
			revision.Add(revisionNode);

			EntitySimilarityAlgorithm entitySimilarityAlgorithm = new EntitySimilarityAlgorithm();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(
				new MockEntitySourceMakerFactory(),
				new EntityDifferencesAlgorithm(), entitySimilarityAlgorithm);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			CheckTreeDifferenceResult(result[0],
				typeof(DeletionTreeDifferenceResult),
				"OriginalKey",
				0);
			CheckTreeDifferenceResult(result[1],
				typeof(AdditionTreeDifferenceResult),
				"RevisionKey",
				0);
		}
#endif
	}
}
