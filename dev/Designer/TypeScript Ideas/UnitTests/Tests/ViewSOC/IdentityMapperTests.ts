/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace IdentityMapperTests
	{
		export class TestCases extends tsUnit.TestClassExtended 
		{
			public constructor_oneParameter()
			{
				let typeMapper = DataForTests.createFullTypeManagerForNodes();

				let testItem = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeBasic);
				this.areIdentical(DataForTests.TestNodeBasic, testItem.TypeToCreate);
				this.isNull(testItem.Categories);
				this.isNull(testItem.ID);
				this.isNull(testItem.ModelTypeInfo);

			}

			public constructor_allParameters()
			{
				const idval = "ID";
				const categoryVal = ["category"];

				let typeMapper = DataForTests.createFullTypeManagerForNodes();
				let testItem = new viewSOC.IdentityMapper(DataForTests.TestNodeBasic, DataForTests.SimilarEntity2, idval, categoryVal);

				this.areIdentical(DataForTests.TestNodeBasic, testItem.TypeToCreate);
				this.areIdentical(categoryVal, testItem.Categories);
				this.areIdentical(idval, testItem.ID);
				let info = viewSOC.TypeInfo.retrieveTypeInfo(DataForTests.SimilarEntity2);
				this.areIdentical(info, testItem.ModelTypeInfo);
			}

			public constructor_allParameters_ModelTypeAsInfo()
			{
				const idval = "ID";
				const categoryVal = ["category"];

				let typeMapper = DataForTests.createFullTypeManagerForNodes();
				let info = viewSOC.TypeInfo.retrieveTypeInfo(DataForTests.SimilarEntity2);
				let testItem = new viewSOC.IdentityMapper(DataForTests.TestNodeBasic, info, idval, categoryVal);

				this.areIdentical(DataForTests.TestNodeBasic, testItem.TypeToCreate);
				this.areIdentical(categoryVal, testItem.Categories);
				this.areIdentical(idval, testItem.ID);
				this.areIdentical(info, testItem.ModelTypeInfo);
			}


			// Most isMatch tests are in IdentityMapperMatchTests.
			// This just proves the two are interconnected.
			public isMatch()
			{
				const idval = "ID";

				let typeMapper = DataForTests.createFullTypeManagerForNodes();

				let testItem = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeBasic, null, idval);

				let matcher = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(idval));
				this.doesNotThrow(()=> testItem.isMatch(matcher));
				this.isTrue(testItem.isMatch(matcher));

			}

			public create()
			{
				const idval = "ID";

				let typeMapper = DataForTests.createFullTypeManagerForNodes();

				let testItem = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeBasic, null, idval);
				let classCreator = <viewSOC.NodeCreator>testItem.makeClassCreatorInstance();
				classCreator.Id = idval;
				let result = <DataForTests.TestNodeBasic>classCreator.create();
				this.isNotNull(result);
				this.areIdentical(result.ID, idval);
				this.isNull(result.Parent);
			}

			public create_WithParent()
			{
				const idval = "ID";
				const idParentVal = "Parent";

				let typeMapper = DataForTests.createFullTypeManagerForNodes();


				let testItem = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeBasic, null, idval);
				let classCreator = <viewSOC.NodeCreator>testItem.makeClassCreatorInstance();
				classCreator.Id = idval;
				let parent = <DataForTests.TestNodeBasic>classCreator.create();
				this.isNotNull(parent);

				classCreator = <viewSOC.NodeCreator>testItem.makeClassCreatorInstance();
				classCreator.Id = idval;
				classCreator.Parent = parent;
				let result = <DataForTests.TestNodeBasic>classCreator.create();
				this.isNotNull(result);
				this.areIdentical(result.ID, idval);
				this.areIdentical(result.Parent, parent);
			}
		}
	}
}