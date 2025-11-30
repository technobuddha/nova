/// <reference path="../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../../../Scripts/ViewSOC/Nodes/INodeContext.ts" />
/// <reference path="../../../Data For Tests/Abstract Subclasses.ts" />
/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />

namespace Tests
{
	export namespace NodeContextTests
	{
		export class TestCases extends tsUnit.TestClassExtended 
		{
			public constructor_Normal()
			{
				let testItem: viewSOC.NodeContext<viewSOC.INode> = null;
				this.doesNotThrow(()=> testItem = new viewSOC.NodeContext<viewSOC.INode>());
				this.isNotNull(testItem.Factories);
			}

			public addFactory()
			{
				let testItem = new viewSOC.NodeContext<viewSOC.INode>();
				let factory = new viewSOC.IdentityFactory<viewSOC.INode>();
				testItem.Factories.push(factory);
				this.areIdentical(1, testItem.Factories.count());
			}

			public addOneService()
			{
				let testItem = new viewSOC.NodeContext<viewSOC.INode>();
				this.isNull(testItem.getService("SERVICE1"));
				testItem.addService("SERVICE1", "VALUE");
				this.areIdentical("VALUE", testItem.getService("SERVICE1"));
			}

			public addTwoServices()
			{
				let testItem = new viewSOC.NodeContext<viewSOC.INode>();
				this.isNull(testItem.getService("SERVICE1"));
				this.isNull(testItem.getService("SERVICE2"));
				testItem.addService("SERVICE1", "VALUE1");
				testItem.addService("SERVICE2", "VALUE2");
				this.areIdentical("VALUE1", testItem.getService("SERVICE1"));
				this.areIdentical("VALUE2", testItem.getService("SERVICE2"));
			}

		}
	}
}