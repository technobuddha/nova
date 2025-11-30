/// <reference path="../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace NodeWithChildrenTests
	{
		export class TestCases extends tsUnit.TestClassExtended 
		{
			/**
			 * The NodeWithChildren class is initialized by using a Mixin already.
			 * This tests the mixin completed
			 */
			public testMixin()
			{
				let testItem = new DataForTests.NodeWithChildrenPublic();
		// already mixed in. 

				let nodeA = new DataForTests.NodePublic("abc");
				let nodeB = new DataForTests.NodePublic("def");
				let nodeC = new DataForTests.NodePublic("zyx");
				let nodeD = new DataForTests.NodePublic("x");
				this.isFunction(testItem.getChildren);
				this.isNotNull(testItem.getChildren());
				testItem.getChildren().add(nodeA);
				this.areIdentical(testItem.getChildren().count(), 1);

	/*
				let nodeB = new DataForTests.NodePublic("def");
				let nodeC = new DataForTests.NodePublic("zyx");
				let nodeD = new DataForTests.NodePublic("x");

				this.isFunction(testItem.count);
				this.areIdentical(testItem.count(), 0);
				this.isFunction(testItem.add);
				testItem.add(nodeA);
				this.areIdentical(testItem.count(), 1);
				this.isFunction(testItem.at);
				this.areIdentical(testItem.at(0), nodeA);
				this.isFunction(testItem.indexOf);
				this.areIdentical(testItem.indexOf(nodeA), 0);
				this.areIdentical(testItem.indexOf(nodeD), -1);
				this.isFunction(testItem.remove);
				testItem.remove(nodeA);
				this.areIdentical(testItem.count(), 0);
				testItem.add(nodeB);
				this.areIdentical(testItem.count(), 1);
				this.isFunction(testItem.getChildren);
				this.isArrayWithLength(testItem.getChildren(), 1);
				this.isFunction(testItem.forEach);
				let counter = 0;
				testItem.forEach((item) => counter++);
				this.areIdentical(counter, 1);

				testItem.add(nodeC);
				this.isFunction(testItem.first);
				this.areIdentical(testItem.first((item) => item === nodeC), nodeC);
				this.areIdentical(testItem.first((item) => item === nodeB), nodeB);
				this.isFunction(testItem.clear);
				testItem.clear();
				this.areIdentical(testItem.count(), 0);
	*/
				// these will be tested in later functions
				this.isFunction(testItem.findDownward);
				this.isFunction(testItem.findCurrent);

			}

			public proveNodeTree()
			{
				let nodes = DataForTests.createNodeTree();
				this.isNotNullOrUndefined(nodes[DataForTests.nodeNameRoot]);
				let root = nodes[DataForTests.nodeNameRoot];
				this.isNotNullOrUndefined(nodes[DataForTests.nodeNameChild1]);
				let child1 = nodes[DataForTests.nodeNameChild1];
				this.isNotNullOrUndefined(nodes[DataForTests.nodeNameChild2SupportsChildren]);
				let child2 = nodes[DataForTests.nodeNameChild2SupportsChildren];
				this.isNotNullOrUndefined(nodes[DataForTests.nodeNameChild3SupportsChildren]);
				let child3 = nodes[DataForTests.nodeNameChild3SupportsChildren];
				this.isNotNullOrUndefined(nodes[DataForTests.nodeNameGrandchild1SupportsChildren]);
				let grandchild1 = nodes[DataForTests.nodeNameGrandchild1SupportsChildren];
				this.isNotNullOrUndefined(nodes[DataForTests.nodeNameGrandchild2]);
				let grandchild2 = nodes[DataForTests.nodeNameGrandchild2];
				this.isNotNullOrUndefined(nodes[DataForTests.nodeNameGrandchild2]);
				let grandchild3 = nodes[DataForTests.nodeNameGrandchild3];
				this.areIdentical(child2.getChildren().count(), 0);
				this.areIdentical(child3.getChildren().count(), 3);
				this.areIdentical(grandchild1.getChildren().count(), 0);
				this.areIdentical(child1.Parent, root);
				this.areIdentical(child2.Parent, root);
				this.areIdentical(child3.Parent, root);
				this.areIdentical(grandchild1.Parent, child3);
				this.areIdentical(grandchild2.Parent, child3);
				this.areIdentical(grandchild3.Parent, child3);

			}

			public findCurrent_RootMatch()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findCurrent(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(DataForTests.nodeNameRoot)));
				this.isNotNull(result);
				this.areIdentical(result, root);
			}

			public findCurrent_RootChild1Match()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findCurrent(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(DataForTests.nodeNameChild1)));
				this.isNotNull(result);
				this.areIdentical(result, nodes[DataForTests.nodeNameChild1]);
			}

			public findCurrent_Grandchild3_NoMatch()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findCurrent(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(DataForTests.nodeNameGrandchild3)));
				this.isNull(result);
			}

			public findCurrent_UnknownID_NoMatch()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findCurrent(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("UNKNOWN")));
				this.isNull(result);
			}


			public findDownward_RootMatch()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findDownward(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(DataForTests.nodeNameRoot)));
				this.isNotNull(result);
				this.areIdentical(result, root);
			}

			public findDownward_RootChild1Match()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findDownward(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(DataForTests.nodeNameChild1)));
				this.isNotNull(result);
				this.areIdentical(result, nodes[DataForTests.nodeNameChild1]);
			}

			public findDownward_RootGrandchild3Match()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findDownward(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(DataForTests.nodeNameGrandchild3)));
				this.isNotNull(result);
				this.areIdentical(result, nodes[DataForTests.nodeNameGrandchild3]);
			}

			public findDownward_UnknownIDNoMatch()
			{
				let nodes = DataForTests.createNodeTree();
				let root = <viewSOC.INodeListSearch> nodes[DataForTests.nodeNameRoot];
				let result = root.findDownward(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("UNKNOWN")));
				this.isNull(result);
			}

		}
	}
}