/// <reference path="../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../../Data For Tests/Abstract Subclasses.ts" />
/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace NodeTests
	{
		/**
		 * Because the Node class is abstract, this uses a custom subclass
		 * called NodePublic.
		 */
		export class TestCases extends tsUnit.TestClassExtended 
		{
			public constructor_NoParameters()
			{
				let testItem = new DataForTests.NodePublic();
				this.isNull(testItem.ID);
				this.isNotNull(testItem.getTypeInfo());
				this.areIdentical(testItem.getTypeInfo().MemberName, "DataForTests.NodePublic");
				this.isNull(testItem.Parent);
			}

			public constructor_Parameters()
			{
				const idval = 'id';
				let parentVal = new DataForTests.NodePublic();
				let testItem = new DataForTests.NodePublic(idval, parentVal);
				this.areIdentical(testItem.ID, idval);
				this.isNotNull(testItem.getTypeInfo());
				this.areIdentical(testItem.getTypeInfo().MemberName, "DataForTests.NodePublic");
				this.areIdentical(testItem.Parent, parentVal);
			}

			//public createFromTypeManager()
			//{
			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	const idval = 'id';
			//	let parentVal = new DataForTests.NodePublic();
			//	let testItem = typeManager.create("DataForTests.NodePublic", [idval, parentVal]);
			//	this.isNotNull(testItem.getTypeInfo());
			//	this.areIdentical(testItem.getTypeInfo().MemberName, "DataForTests.NodePublic");
			//	let typedTestItem = <DataForTests.NodePublic>testItem;
			//	this.areIdentical(typedTestItem.ID, idval);
			//	this.areIdentical(typedTestItem.Parent, parentVal);
			//}

			public findUpward_self()
			{
				let typeManager = DataForTests.createFullTypeManagerForIdentities();

				const idval = 'id';
				const idParentVal = 'idParent';

				let parentVal = new DataForTests.NodePublic(idParentVal);
				let testItem = new DataForTests.NodePublic(idval, parentVal);

				let typedTestItem = <DataForTests.NodePublic>testItem;
				let foundItem = typedTestItem.findUpward(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(idval)));
				this.isNotNull(foundItem);
				this.areIdentical(foundItem, testItem);
			}

			public findUpward_parent()
			{
				let typeManager = DataForTests.createFullTypeManagerForIdentities();

				const idval = 'id';
				const idParentVal = 'idParent';

				let parentVal = new DataForTests.NodePublic(idParentVal);
				let testItem = new DataForTests.NodePublic(idval, parentVal);

				let typedTestItem = <DataForTests.NodePublic>testItem;
				let foundItem = typedTestItem.findUpward(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(idParentVal)));
				this.isNotNull(foundItem);
				this.areIdentical(foundItem, parentVal);
			}

			public findUpward_NoMatch()
			{
				let typeManager = DataForTests.createFullTypeManagerForIdentities();

				const idval = 'id';
				const idParentVal = 'idParent';
				const idSomethingElse = 'unknown';

				let parentVal = new DataForTests.NodePublic(idParentVal);
				let testItem = new DataForTests.NodePublic(idval, parentVal);

				let typedTestItem = <DataForTests.NodePublic>testItem;
				let foundItem = typedTestItem.findUpward(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(idSomethingElse)));
				this.isNull(foundItem);
			}
		}
	}
}