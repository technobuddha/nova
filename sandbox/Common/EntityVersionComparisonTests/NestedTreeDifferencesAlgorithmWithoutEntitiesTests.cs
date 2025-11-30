using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class NestedTreeDifferencesAlgorithmWithoutEntitiesTests
	{
// --- support functions --------------------------------------
		private BaseTreeDifferenceResult TestChildWithoutChildren(
			List<BaseTreeDifferenceResult> results, int indexIntoResults,
			string key, string parentKey,
			Type treeDiffResultType)
		{
			Assert.IsInstanceOfType(results[indexIntoResults], treeDiffResultType);
			BaseTreeDifferenceResult result = (BaseTreeDifferenceResult)results[indexIntoResults];
			Assert.AreEqual(key, result.EntityDifferenceResult.Key);
			Assert.AreEqual(parentKey, result.ParentKey);
			Assert.IsNotInstanceOfType(result.EntityDifferenceResult, typeof(EntityWithChildrenDifferenceResult));

			return result;
		}

		private BaseTreeDifferenceResult TestChildWithChildren(
			List<BaseTreeDifferenceResult> results, int indexIntoResults, 
			string key, string parentKey,
			Type treeDiffResultType, int expectedChildCount)
		{
			Assert.IsInstanceOfType(results[indexIntoResults], treeDiffResultType);
			BaseTreeDifferenceResult result = (BaseTreeDifferenceResult)results[indexIntoResults];
			Assert.AreEqual(key, result.EntityDifferenceResult.Key);
			Assert.AreEqual(parentKey, result.ParentKey);
			Assert.IsInstanceOfType(result.EntityDifferenceResult, typeof(EntityWithChildrenDifferenceResult));
			Assert.AreEqual(expectedChildCount,
				((EntityWithChildrenDifferenceResult)result.EntityDifferenceResult).ChildrenDifferenceResults.Count);
			return result;
		}

// --- test cases -----------------------------------------------------

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedEmptyChild()
		{
			string key = "One";
			EntityList original = new EntityList();
			EntityWithChildrenNode parentOriginalNode = new EntityWithChildrenNode(
				new IdentityEntitySource("EntityName", key, new object()));
			original.Add(parentOriginalNode);
			EntityList revision = new EntityList();
			EntityWithChildrenNode parentRevisionNode = new EntityWithChildrenNode(
				new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(parentRevisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);
		}

		/// <summary>
		/// The children of original and revision lists have one item and both reflect the identical
		/// entity.
		/// Expect 0 results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedOneIdentical()
		{
			string key = "One";
			string childKey = "ChildOne";
			EntityList original = new EntityList();
			EntityWithChildrenNode parentOriginalNode = new EntityWithChildrenNode(
				new IdentityEntitySource("EntityName", key, new object()));
			original.Add(parentOriginalNode);
			EntityNode childOriginalNode = new EntityNode(new IdentityEntitySource(
				"EntityName", childKey, new object()));
			parentOriginalNode.Children.Add(childOriginalNode);
			EntityList revision = new EntityList();
			EntityWithChildrenNode parentRevisionNode = new EntityWithChildrenNode(
				new IdentityEntitySource("EntityName", key, new object()));
			revision.Add(parentRevisionNode);
			EntityNode childRevisionNode = new EntityNode(
				new IdentityEntitySource("EntityName", childKey, new object()));
			parentRevisionNode.Children.Add(childRevisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> result = algorithm.Differences(original, revision);
			Assert.IsNotNull(result);
			Assert.AreEqual(0, result.Count);

			Assert.IsNull(parentOriginalNode.InitialPreviousNode);
			Assert.IsNull(parentOriginalNode.ParentKey);
			Assert.AreSame(original, parentOriginalNode.ParentList);
			Assert.IsNull(childOriginalNode.InitialPreviousNode);
			Assert.AreEqual(key, childOriginalNode.ParentKey);
			Assert.AreSame(parentOriginalNode.Children, childOriginalNode.ParentList);

			Assert.IsNull(parentRevisionNode.InitialPreviousNode);
			Assert.IsNull(parentRevisionNode.ParentKey);
			Assert.AreSame(revision, parentRevisionNode.ParentList);
			Assert.IsNull(childRevisionNode.InitialPreviousNode);
			Assert.AreEqual(key, childRevisionNode.ParentKey);
			Assert.AreSame(parentRevisionNode.Children, childRevisionNode.ParentList);

		}

		/// <summary>
		/// The children of original and revision lists have one item and both reflect the identical
		/// entity.
		/// Expect 2 results, where it describes NoChange.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedOneIdentical_IncludeNoChange()
		{
			string key = "One";
			string childKey = "ChildOne";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList($"[{{'Key': '{key}', 'Children': ['{childKey}']}}]");
			EntityList revision = CreateEntityListRunner.Default.CreateEntityList($"[{{'Key': '{key}', 'Children': ['{childKey}']}}]");


			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			algorithm.IncludeNoChangeInTrees = true;
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			var result0 = TestChildWithChildren(results, 0, key, null, typeof(NoChangeTreeDifferenceResult), 1);
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, childKey, key, typeof(NoChangeTreeDifferenceResult));

		}

		/// <summary>
		/// The child of original has an item. The revision has none.
		/// Expect 1 results. Parent (no change). Child (deleted).
		/// No change exists here because the parent contains a child with an action other than No Change.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedOneDeleted()
		{
			string key = "One";
			string childKey = "ChildOne";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList($"[{{'Key': '{key}', 'Children': ['{childKey}']}}]");
			EntityList revision = CreateEntityListRunner.Default.CreateEntityList($"[{{'Key': '{key}', 'Children': []");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			var result0 = TestChildWithChildren(results, 0, key, null, typeof(NoChangeTreeDifferenceResult), 1);
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, childKey, key, typeof(DeletionTreeDifferenceResult));

		}

		/// <summary>
		/// The original has none. The revision has one.
		/// Expect 1 results. Parent (no change). Child (added).
		/// No change exists here because the parent contains a child with an action other than No Change.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedOneAdded()
		{
			string key = "One";
			string childKey = "ChildOne";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList($"[{{'Key': '{key}', 'Children': []}}]");
			EntityList revision = CreateEntityListRunner.Default.CreateEntityList($"[{{'Key': '{key}', 'Children': ['{childKey}']}}]");


			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			var result0 = TestChildWithChildren(results, 0, key, null, typeof(NoChangeTreeDifferenceResult), 1);
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, childKey, key, typeof(AdditionTreeDifferenceResult));


		}

		/// <summary>
		/// The original has 3 items, with the middle having 1 child. 
		/// The revision has one, matching the middle item in the original.
		/// Expect 2 deletion results.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedDeleteFirstAndLastFromParent()
		{
			string key = "One";
			string key2 = "Two";
			string key2Child = key2 + "child1";
			string key3 = "Three";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{key2Child}']}}, '{key3}']");
         EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key2}', 'Children': ['{key2Child}']}}]");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(2, results.Count);
			var result0 = TestChildWithoutChildren(results, 0, key, null, typeof(DeletionTreeDifferenceResult));
			var result1 = TestChildWithoutChildren(results, 1, key3, null, typeof(DeletionTreeDifferenceResult));

		}


		/// <summary>
		/// Original: "One", "Two" with children: ["Child1", "Child2", "Child3"], "Three"
		/// Revision: "One", "Two" with children: ["Child2"], "Three"
		/// Expected differences: "Two" (no change, but children have changed), "Child1" (deleted), "Child3" (deleted)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedDeleteFirstAndLastFromChild()
		{
			string key = "One";
			string key2 = "Two";
			string key2Child = key2 + "child1";
			string key2Child2 = key2 + "child2";
			string key2Child3 = key2 + "child3";
			string key3 = "Three";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{key2Child}', '{key2Child2}', '{key2Child3}']}}, '{key3}']");
         EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{key2Child2}']}}, '{key3}']");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			var result0 = TestChildWithChildren(results, 0, key2, null, typeof(NoChangeTreeDifferenceResult), 2);
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, key2Child, key2, typeof(DeletionTreeDifferenceResult));
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				1, key2Child3, key2, typeof(DeletionTreeDifferenceResult));

		}

		/// <summary>
		/// Original: "Two" with children: ["Child1"],
		/// Revision: "One", "Two" with children: ["Child1"], "Three"
		/// Expected differences: "One" (added), "Three" (added)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedAddFirstAndLastFromParent()
		{
			string key = "One";
			string key2 = "Two";
			string key2Child = key2 + "child1";
			string key3 = "Three";
         EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key2}', 'Children': ['{key2Child}']}}]");
			EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{key2Child}']}}, '{key3}']");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(2, results.Count);

			var result0 = TestChildWithoutChildren(results, 0, key, null, typeof(AdditionTreeDifferenceResult));
			var result1 = TestChildWithoutChildren(results, 1, key3, null, typeof(AdditionTreeDifferenceResult));

		}

		/// <summary>
		/// Original: "One", "Two" with children: ["Child2"], "Three"
		/// Revision: "One", "Two" with children: ["Child1", "Child2", "Child3"], "Three"
		/// Expected differences: "Two" (no change, but children have changed), "Child1" (added), "Child3" (added)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedAddFirstAndLastFromChild()
		{
			string key = "One";
			string key2 = "Two";
			string key2Child = key2 + "child1";
			string key2Child2 = key2 + "child2";
			string key2Child3 = key2 + "child3";
			string key3 = "Three";
         EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{key2Child2}']}}, '{key3}']");
			EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{key2Child}', '{key2Child2}', '{key2Child3}']}}, '{key3}']");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			var result0 = TestChildWithChildren(results, 0, key2, null, typeof(NoChangeTreeDifferenceResult), 2);
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, key2Child, key2, typeof(AdditionTreeDifferenceResult));
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				1, key2Child3, key2, typeof(AdditionTreeDifferenceResult));

		}

		/// <summary>
		/// Original: "One" with children: ["Child1", "Child2"]
		/// Revision: "One" with children: ["Child2", "Child1"]
		/// Expected differences: "One" (no change, but children have changed), "Child1" (move from), "Child1" (move to)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedSwapTwoChildren()
		{
			string key = "One";
			string keyChild = key + "child1";
			string keyChild2 = key + "child2";
         EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key}', 'Children': ['{keyChild}', '{keyChild2}']}}]");
			EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key}', 'Children': ['{keyChild2}', '{keyChild}']}}]");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			var result0 = TestChildWithChildren(results, 0, key, null, typeof(NoChangeTreeDifferenceResult), 2);
			var childResult0 = TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, keyChild, key, typeof(MoveFromTreeDifferenceResult));
			var childResult1 = TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				1, keyChild, key, typeof(MoveToTreeDifferenceResult));

			Assert.AreEqual(
				((MoveFromTreeDifferenceResult)childResult0).MovementName, 
				((MoveToTreeDifferenceResult)childResult1).MovementName);

		}
		
		/// <summary>
		/// Original: "One", "Two" with children: ["Child1", "Child2"]
		/// Revision: "Two" with children: ["Child2", "Child1", "One"]
		/// Expected differences: "One" (move from), "Two" (no change, but children have changed), 
		/// "One" (move to)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedMoveFromTopToChild()
		{
			string key = "One";
			string key2 = "Two";
			string keyChild = key + "child1";
			string keyChild2 = key + "child2";
         EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{keyChild}', '{keyChild2}']}}]");
			EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key2}', 'Children': ['{keyChild}', '{keyChild2}', '{key}']}}]");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(2, results.Count);

			var result0 = TestChildWithoutChildren(results, 0, key, null, typeof(MoveFromTreeDifferenceResult));
			var result1 = TestChildWithChildren(results, 1, key2, null, typeof(NoChangeTreeDifferenceResult), 1);
			TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result1.EntityDifferenceResult).ChildrenDifferenceResults,
				0, key, key2, typeof(MoveToTreeDifferenceResult));
		}

		/// <summary>
		/// Original: "Two" with children: ["One"]
		/// Revision: "One", "Two" with children: []
		/// Expected differences: "Two" (move from), "One" (move from), 
		/// "One" (move to parent), "Two" (move to)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedMoveFromChildToTopFirst()
		{
			string key = "One";
			string key2 = "Two";
			string keyChild = key + "child1";
			string keyChild2 = key + "child2";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key2}', 'Children': ['{key}']}}]");
         EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': []}}]");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(3, results.Count);
#if true
			// move Key2 from
			BaseTreeDifferenceResult result0 =
				TestChildWithChildren(results, 0, key2, null, typeof(MoveFromTreeDifferenceResult), 0);

			// move key to and child from
			BaseTreeDifferenceResult result1 =
				TestChildWithoutChildren(results, 1, key, null, typeof(MoveToTreeDifferenceResult));

			// Move Key later in its list
			BaseTreeDifferenceResult result2 =
				TestChildWithChildren(results, 2, key2, null, typeof(MoveToTreeDifferenceResult), 1);
			BaseTreeDifferenceResult childOfResult2 = TestChildWithoutChildren(
				((EntityWithChildrenDifferenceResult) result2.EntityDifferenceResult).ChildrenDifferenceResults, 
				0, key, key2, typeof(MoveFromTreeDifferenceResult));
#else
			// move Key2 from
			BaseTreeDifferenceResult result0 =
				TestChildWithChildren(results, 0, key2, null, typeof(MoveFromTreeDifferenceResult), 1);
			BaseTreeDifferenceResult childOfResult0 = TestChildWithoutChildren(
				((EntityWithChildrenDifferenceResult) result0.EntityDifferenceResult).ChildrenDifferenceResults, 
				0, key, key2, typeof(MoveFromTreeDifferenceResult));

			// move key to and child from
			BaseTreeDifferenceResult result1 =
				TestChildWithoutChildren(results, 1, key, null, typeof(MoveToTreeDifferenceResult));

			// Move Key later in its list
			BaseTreeDifferenceResult result2 =
				TestChildWithChildren(results, 2, key2, null, typeof(MoveToTreeDifferenceResult), 0);
#endif
			Assert.AreEqual(((MoveFromTreeDifferenceResult)result0).MovementName,
				((MoveToTreeDifferenceResult)result2).MovementName);
			Assert.AreEqual(((MoveFromTreeDifferenceResult)childOfResult2).MovementName,
				((MoveToTreeDifferenceResult)result1).MovementName);

		}

		/// <summary>
		/// Original: "Two" with children: ["Child2", "Child1", "One"]
		/// Revision: "One", "Two" with children: ["Child1", "Child2"]
		/// Expected differences: "Two" (move from), "One" (move from), 
		/// "One" (move to parent), "Two" (move to)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedMoveFromChildWithCompanionsToTopFirst()
		{
			string key = "One";
			string key2 = "Two";
			string keyChild = key + "child1";
			string keyChild2 = key + "child2";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key2}', 'Children': ['{keyChild}', '{keyChild2}', '{key}']}}]");
         EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"['{key}', {{'Key': '{key2}', 'Children': ['{keyChild}', '{keyChild2}']}}]");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(3, results.Count);
#if true
			var result0 = TestChildWithChildren(results, 0, key2, null, typeof(MoveFromTreeDifferenceResult), 0);
			var result1 = TestChildWithoutChildren(results, 1, key, null, typeof(MoveToTreeDifferenceResult));
			var result2 = TestChildWithChildren(results, 2, key2, null, typeof(MoveToTreeDifferenceResult), 1);
			var childResult2 = TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result2.EntityDifferenceResult).ChildrenDifferenceResults,
				0, key, key2, typeof(MoveFromTreeDifferenceResult));
#else
			var result0 = TestChildWithChildren(results, 0, key2, null, typeof(MoveFromTreeDifferenceResult), 1);
			var childResult0 = TestChildWithoutChildren(((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, key, key2, typeof(MoveFromTreeDifferenceResult));
			var result1 = TestChildWithoutChildren(results, 1, key, null, typeof(MoveToTreeDifferenceResult));
			var result2 = TestChildWithChildren(results, 2, key2, null, typeof(MoveToTreeDifferenceResult), 0);
#endif
			Assert.AreEqual(
				((MoveFromTreeDifferenceResult)result0).MovementName, 
				((MoveToTreeDifferenceResult)result2).MovementName);
			Assert.AreEqual(
				((MoveFromTreeDifferenceResult)childResult2).MovementName, 
				((MoveToTreeDifferenceResult)result1).MovementName);

		}

		/// <summary>
		/// Original: "Two" with children: ["Three"]
		/// Revision: "Two" with children: [], "Three"
		/// Expected differences: "Two" (no change, but children have changed), "Three" (move from), 
		/// "Three" (move to)
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NestedMoveFromChildToTopLast()
		{
			string key2 = "Two";
			string key3 = "Three";
			EntityList original = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key2}', 'Children': ['{key3}']}}]");
         EntityList revision = CreateEntityListRunner.Default.CreateEntityList(
				$"[{{'Key': '{key2}', 'Children': []}}, '{key3}']");

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(new MockEntitySourceMakerFactory());
			List<BaseTreeDifferenceResult> results = algorithm.Differences(original, revision);
			Assert.IsNotNull(results);
			Assert.AreEqual(2, results.Count);

			var result0 = TestChildWithChildren(results, 0, key2, null, typeof(NoChangeTreeDifferenceResult), 1);
			var childResult0 = TestChildWithoutChildren(
				((EntityWithChildrenDifferenceResult)result0.EntityDifferenceResult).ChildrenDifferenceResults,
				0, key3, key2, typeof(MoveFromTreeDifferenceResult));
			var result1 = TestChildWithoutChildren(results, 1, key3, null, typeof(MoveToTreeDifferenceResult));

			Assert.AreEqual(((MoveFromTreeDifferenceResult)childResult0).MovementName,
				((MoveToTreeDifferenceResult)result1).MovementName);

		}

	}
}
