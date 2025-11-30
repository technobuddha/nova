using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class TreeDifferencesAlgorithmWithoutEntitiesTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void EmptyInputs()
		{
			EntityList original = new EntityList();
			EntityList revision = new EntityList();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);
		}

		/// <summary>
		/// The original and revision lists have one item and both reflect the identical
		/// entity. Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 0 results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIdentical()
		{
			string key = "One";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(),null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);

			Assert.IsNull(originalNode.InitialPreviousNode);
			Assert.IsNull(originalNode.ParentKey);
			Assert.AreSame(original, originalNode.ParentList);
			Assert.IsNull(revisionNode.InitialPreviousNode);
			Assert.IsNull(revisionNode.ParentKey);
			Assert.AreSame(revision, revisionNode.ParentList);
		}

		/// <summary>
		/// The original and revision lists have one item and both reflect the identical
		/// entity. Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 1 results, where it describes NoChange.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIdentical_IncludeNoChange()
		{
			string key = "One";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(),null);
			algorithm.IncludeNoChangeInTrees = true;
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(NoChangeTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			Assert.IsNull(result0.ParentKey);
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
			string key1 = "One";
			string key2 = "Two";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key1, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key1, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(),null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);

			Assert.IsNull(originalNode.InitialPreviousNode);
			Assert.IsNull(originalNode.ParentKey);
			Assert.AreSame(original, originalNode.ParentList);
			Assert.IsNull(revisionNode.InitialPreviousNode);
			Assert.IsNull(revisionNode.ParentKey);
			Assert.AreSame(revision, revisionNode.ParentList);

			Assert.IsNotNull(originalNode2.InitialPreviousNode);
			Assert.AreSame(originalNode, originalNode2.InitialPreviousNode);
			Assert.IsNull(originalNode2.ParentKey);
			Assert.AreSame(original, originalNode2.ParentList);
			Assert.IsNotNull(revisionNode2.InitialPreviousNode);
			Assert.AreSame(revisionNode, revisionNode2.InitialPreviousNode);
			Assert.IsNull(revisionNode2.ParentKey);
			Assert.AreSame(revision, revisionNode2.ParentList);

		}

		/// <summary>
		/// The original and revision lists have two items and both reflect the identical
		/// entity. Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 2 results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoIdentical_IncludeNoChange()
		{
			string key1 = "One";
			string key2 = "Two";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key1, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key1, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(),null);
			algorithm.IncludeNoChangeInTrees = true;
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(NoChangeTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(NoChangeTreeDifferenceResult));

		}

		/// <summary>
		/// The original has an item. The revision has none.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 1 result.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDeleted()
		{
			string key = "One";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityList revision = new EntityList();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(DeletionTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			Assert.IsNull(result0.ParentKey);

		}

		/// <summary>
		/// The original has none. The revision has one.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 1 addition.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneAdded()
		{
			string key = "One";
			EntityList original = new EntityList();
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(1, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(AdditionTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			Assert.IsNull(result0.ParentKey);

		}

		/// <summary>
		/// The original has an item. The revision has none.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 1 result.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoDeleted()
		{
			string key = "One";
			string key2 = "Two";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);

			EntityList revision = new EntityList();

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(DeletionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(DeletionTreeDifferenceResult));

		}

		/// <summary>
		/// The original has none. The revision has two.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 2 additions.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoAdded()
		{
			string key = "One";
			string key2 = "Two";
			EntityList original = new EntityList();
			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);


			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(AdditionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(AdditionTreeDifferenceResult));

		}

		/// <summary>
		/// The original three items. The revision has one, matching the middle item in the original.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 2 deletion results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DeletedNoChangeDeleted()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(DeletionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(DeletionTreeDifferenceResult));

		}

		/// <summary>
		/// The original three items. The revision has one, matching the middle item in the original.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 2 addition results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AddedNoChangeAdded()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);

			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(AdditionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(AdditionTreeDifferenceResult));

		}

		/// <summary>
		/// The original three items. The revision has one, matching the first item in the original.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 2 deletion results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NoChangeDeletedDeleted()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);

			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(DeletionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(DeletionTreeDifferenceResult));

		}

		/// <summary>
		/// The original three items. The revision has one, matching the first item in the original.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 2 addition results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NoChangeAddedAdded()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);

			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(AdditionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(AdditionTreeDifferenceResult));

		}


		/// <summary>
		/// The original three items. The revision has one, matching the last item in the original.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// Expect 2 deletion results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DeletedDeletedNoChange()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);

			EntityList revision = new EntityList();
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(DeletionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(DeletionTreeDifferenceResult));

		}

		/// <summary>
		/// The original three items. The revision has one, matching the last item in the original.
		/// Expect 2 addition results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AddedAddedNoChange()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);

			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(AdditionTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(AdditionTreeDifferenceResult));

		}

		/// <summary>
		/// The original has two items. The revision has the same two items in reverse order.
		/// "One", "Two" -> "Two" (no change), "One" (moved)
		/// Expect 2 move results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TwoMoveFirstToSecond()
		{
			string key = "One";
			string key2 = "Two";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(MoveToTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			BaseTreeDifferenceResult result1 = (BaseTreeDifferenceResult)result[1];
			Assert.AreEqual(key, result0.EntityDifferenceResult.Key);
			Assert.AreEqual(key, result1.EntityDifferenceResult.Key);
			Assert.AreEqual(
				((MoveFromTreeDifferenceResult)result[0]).MovementName, 
				((MoveToTreeDifferenceResult)result[1]).MovementName);
			Assert.IsNull(result0.ParentKey);
			Assert.IsNull(result1.ParentKey);

		}

		/// <summary>
		/// The original has 3 items. The revision has the same 3 items with the last
		/// being the first in the original.
		/// "One", "Two", "Three" -> "Two" (no change), "Three" (no change), "One" (moved)
		/// Expect 2 move results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void ThreeMoveFirstToThird()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(MoveToTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			BaseTreeDifferenceResult result1 = (BaseTreeDifferenceResult)result[1];
			Assert.AreEqual(key, result0.EntityDifferenceResult.Key);
			Assert.AreEqual(key, result1.EntityDifferenceResult.Key);
			Assert.AreEqual(((MoveFromTreeDifferenceResult)result[0]).MovementName, 
				((MoveToTreeDifferenceResult)result[1]).MovementName);
		}

		/// <summary>
		/// The original has 3 items. The revision has the same 3 items with the first
		/// being the last in the original.
		/// "One", "Two", "Three" -> "Three" (no change), "One" (moved), "Two" (moved)
		/// Expect 4 move results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void ThreeMoveThirdToFirst()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);

			EntityList revision = new EntityList();
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(4, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[2], typeof(MoveToTreeDifferenceResult));
			Assert.IsInstanceOfType(result[3], typeof(MoveToTreeDifferenceResult));
			Assert.AreEqual(
				((MoveFromTreeDifferenceResult)result[0]).MovementName, 
				((MoveToTreeDifferenceResult)result[2]).MovementName);
			Assert.AreEqual(
				((MoveFromTreeDifferenceResult)result[1]).MovementName, 
				((MoveToTreeDifferenceResult)result[3]).MovementName);
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			BaseTreeDifferenceResult result1 = (BaseTreeDifferenceResult)result[1];
			BaseTreeDifferenceResult result2 = (BaseTreeDifferenceResult)result[2];
			BaseTreeDifferenceResult result3 = (BaseTreeDifferenceResult)result[3];
			Assert.AreEqual(key, result0.EntityDifferenceResult.Key);
			Assert.AreEqual(key2, result1.EntityDifferenceResult.Key);
			Assert.AreEqual(key, result2.EntityDifferenceResult.Key);
			Assert.AreEqual(key2, result3.EntityDifferenceResult.Key);

		}

		/// <summary>
		/// The original has 3 items. The revision has the same 3 items with the first
		/// being the last in the original.
		/// "One", "Two", "Three" -> "One" (no change), "Three" (no change), "Two" (moved)
		/// Expect 2 move results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void ThreeMoveThirdToSecond()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);

			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(MoveToTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			BaseTreeDifferenceResult result1 = (BaseTreeDifferenceResult)result[1];
			Assert.AreEqual(
				((MoveFromTreeDifferenceResult)result[0]).MovementName, 
				((MoveToTreeDifferenceResult)result[1]).MovementName);
			Assert.AreEqual(key2, result0.EntityDifferenceResult.Key);
			Assert.AreEqual(key2, result1.EntityDifferenceResult.Key);

		}

		/// <summary>
		/// The original has 4 items. The revision has the same 4 items with the last
		/// two being the first two in the original.
		/// "One", "Two", "Three", "Four" -> "Three" (no change), "Four" (no change), "One" (moved), "Two" (moved)
		/// Expect 4 move results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void FourMovePairFirstToLast()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			string key4 = "Four";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);
			EntityNode originalNode4 = new EntityNode(new IdentityEntitySource("EntityName", key4, new object()));
			original.Add(originalNode4);

			EntityList revision = new EntityList();
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);
			EntityNode revisionNode4 = new EntityNode(new IdentityEntitySource("EntityName", key4, new object()));
			revision.Add(revisionNode4);
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(4, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[2], typeof(MoveToTreeDifferenceResult));
			Assert.IsInstanceOfType(result[3], typeof(MoveToTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			BaseTreeDifferenceResult result1 = (BaseTreeDifferenceResult)result[1];
			BaseTreeDifferenceResult result2 = (BaseTreeDifferenceResult)result[2];
			BaseTreeDifferenceResult result3 = (BaseTreeDifferenceResult)result[3];
			Assert.AreEqual(((MoveFromTreeDifferenceResult)result[0]).MovementName, 
				((MoveToTreeDifferenceResult)result[2]).MovementName);
			Assert.AreEqual(((MoveFromTreeDifferenceResult)result[1]).MovementName, 
				((MoveToTreeDifferenceResult)result[3]).MovementName);
			Assert.AreEqual(key, result0.EntityDifferenceResult.Key);
			Assert.AreEqual(key, result2.EntityDifferenceResult.Key);
			Assert.AreEqual(key2, result1.EntityDifferenceResult.Key);
			Assert.AreEqual(key2, result3.EntityDifferenceResult.Key);
		}

		/// <summary>
		/// The original has 4 items.
		/// "One", "Two", "Three", "Four" -> "One" (no change), "Four" (no change), "Two" (moved), "Three" (moved)
		/// Expect 4 move results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void FourMovePairMiddleToLast()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			string key4 = "Four";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);
			EntityNode originalNode4 = new EntityNode(new IdentityEntitySource("EntityName", key4, new object()));
			original.Add(originalNode4);

			EntityList revision = new EntityList();
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode4 = new EntityNode(new IdentityEntitySource("EntityName", key4, new object()));
			revision.Add(revisionNode4);
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(4, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[2], typeof(MoveToTreeDifferenceResult));
			Assert.IsInstanceOfType(result[3], typeof(MoveToTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			BaseTreeDifferenceResult result1 = (BaseTreeDifferenceResult)result[1];
			BaseTreeDifferenceResult result2 = (BaseTreeDifferenceResult)result[2];
			BaseTreeDifferenceResult result3 = (BaseTreeDifferenceResult)result[3];
			Assert.AreEqual(((MoveFromTreeDifferenceResult)result[0]).MovementName, 
				((MoveToTreeDifferenceResult)result[2]).MovementName);
			Assert.AreEqual(((MoveFromTreeDifferenceResult)result[1]).MovementName, 
				((MoveToTreeDifferenceResult)result[3]).MovementName);
			Assert.AreEqual(key2, result0.EntityDifferenceResult.Key);
			Assert.AreEqual(key2, result2.EntityDifferenceResult.Key);
			Assert.AreEqual(key3, result1.EntityDifferenceResult.Key);
			Assert.AreEqual(key3, result3.EntityDifferenceResult.Key);
		}

		/// <summary>
		/// The original has 4 items.
		/// "One", "Two", "Three", "Four" -> "Two" (no change), "Three" (no change), "One" (moved), "Four" (no change)
		/// Expect 2 move results.
		/// Each EntitySource has no property/value pairs as this
		/// test is about the Tree algorithm, not the Entity algorithm.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void FourMovePairMiddleToFirst()
		{
			string key = "One";
			string key2 = "Two";
			string key3 = "Three";
			string key4 = "Four";
			EntityList original = new EntityList();
			EntityNode originalNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			original.Add(originalNode);
			EntityNode originalNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			original.Add(originalNode2);
			EntityNode originalNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			original.Add(originalNode3);
			EntityNode originalNode4 = new EntityNode(new IdentityEntitySource("EntityName", key4, new object()));
			original.Add(originalNode4);

			EntityList revision = new EntityList();
			EntityNode revisionNode2 = new EntityNode(new IdentityEntitySource("EntityName", key2, new object()));
			revision.Add(revisionNode2);
			EntityNode revisionNode3 = new EntityNode(new IdentityEntitySource("EntityName", key3, new object()));
			revision.Add(revisionNode3);
			EntityNode revisionNode = new EntityNode(new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(revisionNode);
			EntityNode revisionNode4 = new EntityNode(new IdentityEntitySource("EntityName", key4, new object()));
			revision.Add(revisionNode4);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory(), null);
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(2, result.Count);
			Assert.IsInstanceOfType(result[0], typeof(MoveFromTreeDifferenceResult));
			Assert.IsInstanceOfType(result[1], typeof(MoveToTreeDifferenceResult));
			BaseTreeDifferenceResult result0 = (BaseTreeDifferenceResult)result[0];
			BaseTreeDifferenceResult result1 = (BaseTreeDifferenceResult)result[1];
			Assert.AreEqual(((MoveFromTreeDifferenceResult)result[0]).MovementName, 
				((MoveToTreeDifferenceResult)result[1]).MovementName);
			Assert.AreEqual(key, result0.EntityDifferenceResult.Key);
			Assert.AreEqual(key, result1.EntityDifferenceResult.Key);
		}
	}
}
