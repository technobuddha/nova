/// <reference path="../../Scripts/ViewSOC/Nodes/INode.ts" />

namespace DataForTests
{
	/**
	 * Node class is abstract. Use this to represent it in tests.
	 */
	export class NodePublic extends viewSOC.Node
	{
		constructor(id?: string, parent?: viewSOC.INode)
		{
			super(id, parent);
		}
	}
	viewSOC.ClassInfo.define("DataForTests", NodePublic, "viewSOC", null, viewSOC.NodeCreator);

	/**
	 * NodeWithChildren<T> class is abstract. Use this in tests.
	 */
	export class NodeWithChildrenPublic extends viewSOC.NodeWithChildren<viewSOC.INode>
	{
		constructor(id?: string, parent?: viewSOC.INodeWithChildren<viewSOC.INode>)
		{
			super(id, parent);
		}

	}
	viewSOC.ClassInfo.define("DataForTests", NodeWithChildrenPublic, "viewSOC", null, viewSOC.NodeCreator);

}