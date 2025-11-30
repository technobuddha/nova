/// <reference path="../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../Scripts/ViewSOC/Nodes/INodeWithChildren.ts" />
/// <reference path="../../Scripts/ViewSOC/IList.ts" />
/// <reference path="../../Scripts/ViewSOC/Nodes/INodeListSearch.ts" />
/// <reference path="../../Scripts/ViewSOC/Member Metadata.ts" />

namespace DataForTests
{

	// These are ID values for a tree of nodes
	export const nodeNameRoot = "Root";
	export const nodeNameChild1 = "Child1";
	export const nodeNameChild2SupportsChildren = "Child2.SupportsChildren";
	export const nodeNameChild3SupportsChildren = "Child3.SupportsChildren";
	export const nodeNameGrandchild1SupportsChildren = "GrandChild1.SupportsChildren";
	export const nodeNameGrandchild2 = "GrandChild2";
	export const nodeNameGrandchild3 = "GrandChild3";

	// Creates a tree 3 levels deep. Root has 3 children, with the 3rd containing
	// children. The 2nd is children capable. The 1st is not.
	// The grandchildren of the 3rd have no children. The first is children capable.

	// Returns an object with properties containing all nodes.
	// Property names are the same as the name of the ID, with "Root" as the base
	export function createNodeTree(): Object
	{
		let typeManager = DataForTests.createFullTypeManagerForNodes();

		let container = {};
		let nodeClassCreator = new viewSOC.NodeCreator(NodeWithChildrenPublic);

		nodeClassCreator.Id = nodeNameRoot;

		let root = container[nodeNameRoot] = <DataForTests.NodeWithChildrenPublic> nodeClassCreator.create();

		nodeClassCreator = new viewSOC.NodeCreator(NodePublic);
		nodeClassCreator.Id = nodeNameChild1;
		nodeClassCreator.Parent = root;
		container[nodeNameChild1] = <DataForTests.NodePublic>nodeClassCreator.create();


		nodeClassCreator = new viewSOC.NodeCreator(NodeWithChildrenPublic);
		nodeClassCreator.Id = nodeNameChild2SupportsChildren;
		nodeClassCreator.Parent = root;

		container[nodeNameChild2SupportsChildren] = <DataForTests.NodeWithChildrenPublic> nodeClassCreator.create();

		nodeClassCreator = new viewSOC.NodeCreator(NodeWithChildrenPublic);
		nodeClassCreator.Id = nodeNameChild3SupportsChildren;
		nodeClassCreator.Parent = root;
		let child3 = container[nodeNameChild3SupportsChildren] = <DataForTests.NodeWithChildrenPublic> nodeClassCreator.create();

		nodeClassCreator = new viewSOC.NodeCreator(NodeWithChildrenPublic);
		nodeClassCreator.Id = nodeNameGrandchild1SupportsChildren;
		nodeClassCreator.Parent = child3;
		container[nodeNameGrandchild1SupportsChildren] = <DataForTests.NodeWithChildrenPublic> nodeClassCreator.create();


		nodeClassCreator = new viewSOC.NodeCreator(NodePublic);
		nodeClassCreator.Id = nodeNameGrandchild2;
		nodeClassCreator.Parent = child3;
		container[nodeNameGrandchild2] = <DataForTests.NodePublic> nodeClassCreator.create();

		nodeClassCreator = new viewSOC.NodeCreator(NodePublic);
		nodeClassCreator.Id = nodeNameGrandchild3;
		nodeClassCreator.Parent = child3;
		container[nodeNameGrandchild3] = <DataForTests.NodePublic> nodeClassCreator.create();

		return container;
	}

	// Defines a Node, registered in a TypeManager, and returns its ClassInfo.
	export function getNodeClassInfo(): viewSOC.ClassInfo
	{
		const NodePublic = "NodePublic";
		let typeManager = DataForTests.createFullTypeManagerForNodes();

		return <viewSOC.ClassInfo>typeManager.getMemberInfo(NodePublic);

	}

	export const InterfaceID_TestNodeInterface1 = "TestNodeInterface1";
	export const InterfaceID_TestNodeInterface2 = "TestNodeInterface2";
	export const InterfaceID_TestNodeInterface1Extended = "TestNodeInterface1Extended";
	export const InterfaceID_TestNodeInterface1Companion = "TestNodeInterface1Companion";

	export const InterfaceID_IEntity = "IEntity";
	export const InterfaceID_ISimilarEntities = "ISimilarEntities";

	export class TestNodeBasic extends viewSOC.Node
	{
		constructor(id?: string, parent?: viewSOC.INode)
		{
			super(id, parent);
		}
	}

	export interface TestNodeInterface1
	{
		Interface1: string;
	}

	export interface TestNodeInterface2
	{
		Interface2: string;
	}

	export interface TestNodeInterface1Companion
	{
		Companion1: number;
	}

	export interface TestNodeInterface1Extended extends TestNodeInterface1, TestNodeInterface1Companion
	{
		ExtendedInterface1: string;
	}

	export class TestNodeClassWithInterface1 extends viewSOC.Node implements TestNodeInterface1
	{
		constructor(id?: string, parent?: viewSOC.INode)
		{
			super(id, parent);
		}
		Interface1: string;
	}

	export class TestNodeClassWithInterface2 extends viewSOC.Node implements TestNodeInterface2
	{
		constructor(id?: string, parent?: viewSOC.INode)
		{
			super(id, parent);
		}
		Interface2: string;
		ExtendedInterface2: string;
	}

	export class TestNodeClassWithInterfaceCompanion1 
		extends TestNodeClassWithInterface1 
		implements TestNodeInterface1Extended
	{
		constructor(id?: string, parent?: viewSOC.INode)
		{
			super(id, parent);
		}
		Interface1: string;
		Companion1: number;
		ExtendedInterface1: string;
	}

	// For our entity classes
	export interface IEntity extends viewSOC.IType
	{
		Key: string;
	}

	export abstract class BaseEntity extends viewSOC.TypedClass implements IEntity
	{
		constructor(key: string)
		{
			super();
			this.Key = key;
		}
		public Key: string;
	}

	export class BaseEntityCreator extends viewSOC.BaseClassCreator
	{
		public Key: string;
		protected instanceCreator(constructorFunction: Function): viewSOC.IView
		{
			return new (<any>constructorFunction)(this.Key);
		}
	}

	export interface ISimilarEntities
	{
		value: number;
	}

	export class SimilarEntity1 extends BaseEntity implements ISimilarEntities
	{
		public value: number;
	}

	export class SimilarEntity2 extends BaseEntity implements ISimilarEntities
	{
		public value: number;
	}

	export function createFullTypeManagerForNodes() : viewSOC.TypeManager
	{
		let tm = new viewSOC.TypeManager(viewSOC.MemberResolver.Default);
		new viewSOC.ClassInfo(tm,'DataForTests', TestNodeBasic, 
			'viewSOC', 
			null, viewSOC.NodeCreator);


		new viewSOC.ClassInfo(tm,'DataForTests', TestNodeClassWithInterface1,
			'viewSOC', 
			[DataForTests.InterfaceID_TestNodeInterface1],
			viewSOC.NodeCreator);

		new viewSOC.ClassInfo(tm,'DataForTests', TestNodeClassWithInterface2,
			null, 
			[DataForTests.InterfaceID_TestNodeInterface2],
			viewSOC.NodeCreator);

		new viewSOC.ClassInfo(tm,'DataForTests', TestNodeClassWithInterfaceCompanion1,
			null, 
			[DataForTests.InterfaceID_TestNodeInterface1Extended],
			viewSOC.NodeCreator);

		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestNodeInterface1);
		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestNodeInterface2);
		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestNodeInterface1Companion);
		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestNodeInterface1Extended,
			[DataForTests.InterfaceID_TestNodeInterface1, 
				DataForTests.InterfaceID_TestNodeInterface1Companion]);

		new viewSOC.ClassInfo(tm,'DataForTests', BaseEntity, 'viewSOC', [InterfaceID_IEntity]);
		new viewSOC.ClassInfo(tm,'DataForTests', SimilarEntity1, null, [InterfaceID_ISimilarEntities],
			BaseEntityCreator);

		new viewSOC.ClassInfo(tm,'DataForTests', SimilarEntity2, null, [InterfaceID_ISimilarEntities],
			BaseEntityCreator);

		new viewSOC.InterfaceInfo(tm, InterfaceID_IEntity, [viewSOC.InterfaceID_IType]);
		new viewSOC.InterfaceInfo(tm, InterfaceID_ISimilarEntities);

		return tm;
	}

}