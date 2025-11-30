/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentityFactory.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentityMapper.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace IdentityFactoryTests
	{
		export class TestCases extends tsUnit.TestClassExtended 
		{

			public constructor_noId()
			{
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();
				this.isNull(testItem.ID);
				this.areIdentical(testItem.getMappers().count(), 0);
			}

			public constructor_withId()
			{
				const idval = "ID";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>(idval);
				this.areIdentical(testItem.ID, idval);
				this.areIdentical(testItem.getMappers().count(), 0);
			}

			public map()
			{
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeMapper = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1);
				testItem.map(nodeMapper);
				this.areIdentical(testItem.getMappers().count(), 1);
				this.areIdentical(testItem.getMappers().at(0), nodeMapper);

				let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1);
				testItem.map(nodeMapper2);

				let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1);
				testItem.map(nodeMapper3);
				this.areIdentical(testItem.getMappers().count(), 3);
				this.areIdentical(testItem.getMappers().at(0), nodeMapper);
				this.areIdentical(testItem.getMappers().at(1), nodeMapper2);
				this.areIdentical(testItem.getMappers().at(2), nodeMapper3);

			}

			public getMapperMatchOne_Match()
			{
				const id1Val = "ID1";
				const id2Val = "ID2";
				const id3Val = "ID3";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
				testItem.map(nodeMapper1);

				let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id2Val);
				testItem.map(nodeMapper2);

				let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id3Val);
				testItem.map(nodeMapper3);

				let matcher1 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(id1Val));
				let found1 = testItem.getMapper(matcher1);
				this.areIdentical(nodeMapper1, found1);
				let matcher2 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(id2Val));
				let found2 = testItem.getMapper(matcher2);
				this.areIdentical(nodeMapper2, found2);
				let matcher3 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(id3Val));
				let found3 = testItem.getMapper(matcher3);
				this.areIdentical(nodeMapper3, found3);
			}

			public getMapperMatchOne_NoMatch()
			{
				const idVal = "ID";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeMapper = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, idVal);
				testItem.map(nodeMapper);

				let matcher = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher("UNKNOWN"));
				let found = testItem.getMapper(matcher);
				this.isNull(found);

			}


			public getMapperMatchMultiple_MatchFirst()
			{
				const id1Val = "ID1";
				const id2Val = "ID2";
				const id3Val = "ID3";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
				testItem.map(nodeMapper1);

				let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id2Val);
				testItem.map(nodeMapper2);

				let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id3Val);
				testItem.map(nodeMapper3);

				let matcher1 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(id1Val));
				let matcher2 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(id2Val));
				let matcher3 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(id3Val));
				let found = testItem.getMapper([matcher1, matcher2, matcher3]);
				this.areIdentical(nodeMapper1, found);

				found = testItem.getMapper([matcher3, matcher1, matcher2]);
				this.areIdentical(nodeMapper3, found);
			}


			public getMapperMatchMultiple_MatchLast()
			{
				const id1Val = "ID1";
				const id2Val = "ID2";
				const id3Val = "ID3";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
				testItem.map(nodeMapper1);

				let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id2Val);
				testItem.map(nodeMapper2);

				let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id3Val);
				testItem.map(nodeMapper3);

				let matcher1 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher("UNKNOWN1"));
				let matcher2 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher("UNKNOWN2"));
				let matcher3 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher(id3Val));
				let found = testItem.getMapper([matcher1, matcher2, matcher3]);
				this.areIdentical(nodeMapper3, found);
			}


			public getMapperMatchMultiple_NoMatch()
			{
				const id1Val = "ID1";
				const id2Val = "ID2";
				const id3Val = "ID3";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
				testItem.map(nodeMapper1);

				let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id2Val);
				testItem.map(nodeMapper2);

				let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id3Val);
				testItem.map(nodeMapper3);

				let matcher1 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher("UNKNOWN1"));
				let matcher2 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher("UNKNOWN2"));
				let matcher3 = new viewSOC.IdentityMatch(viewSOC.Identity, new viewSOC.IDMatcher("UNKNOWN3"));
				let found = testItem.getMapper([matcher1, matcher2, matcher3]);
				this.isNull(found);
			}

			public makeClassCreatorInstance()
			{
				const id1Val = "ID1";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
				testItem.map(nodeMapper1);

				let matcher = new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(id1Val));
				let classCreator = <viewSOC.NodeCreator>testItem.makeClassCreatorInstance(matcher);
				classCreator.Id =id1Val;
				let resultNode = <viewSOC.IIdentity>classCreator.create();
				this.isNotNull(resultNode);
				let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);
				this.areIdentical(resultNode.getTypeInfo(), nodeType);
				this.areIdentical(resultNode.ID, id1Val);
			}


			//public create()
			//{
			//	const id1Val = "ID1";
			//	let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

			//	let typeManager = DataForTests.createFullTypeManagerForNodes();
			//	let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
			//	testItem.map(nodeMapper1);

			//	let resultNode = testItem.create(nodeMapper1, id1Val, null);
			//	this.isNotNull(resultNode);
			//	let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);
			//	this.areIdentical(resultNode.getTypeInfo(), nodeType);
			//	this.areIdentical(resultNode.ID, id1Val);
			//}

			//public createById()
			//{
			//	const id1Val = "ID1";
			//	const id2Val = "ID2";
			//	const id3Val = "ID3";
			//	let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

			//	let typeManager = DataForTests.createFullTypeManagerForNodes();
			//	let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
			//	testItem.map(nodeMapper1);

			//	let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id2Val);
			//	testItem.map(nodeMapper2);

			//	let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id3Val);
			//	testItem.map(nodeMapper3);

			//	let created1 = testItem.createById(id1Val, id1Val+"_ID", null);
			//	this.isNotNull(created1);
			//	let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);
			//	this.areIdentical(created1.getTypeInfo(), nodeType);
			//	this.areIdentical(created1.ID, id1Val + "_ID");
			//	this.isNull(created1.Parent);
			//	let created2 = testItem.createById(id2Val, id2Val+"_ID", created1);
			//	this.isNotNull(created2);
			//	this.areIdentical(created2.getTypeInfo(), nodeType);
			//	this.areIdentical(created2.ID, id2Val + "_ID");
			//	this.areIdentical(created2.Parent, created1);
			//}

			//public createById_NoMatch()
			//{
			//	const id1Val = "ID1";
			//	const id2Val = "ID2";
			//	const id3Val = "ID3";
			//	let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

			//	let typeManager = DataForTests.createFullTypeManagerForNodes();
			//	let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
			//	testItem.map(nodeMapper1);

			//	let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id2Val);
			//	testItem.map(nodeMapper2);

			//	let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id3Val);
			//	testItem.map(nodeMapper3);

			//	let created1 = testItem.createById("UNKNOWN", id1Val+"_ID", null);
			//	this.isNull(created1);
			//}


			//public createByModel_NoCategory_Match()
			//{
			//	const id1Val = "ID1";
			//	const id2Val = "ID2";
			//	const category1Val = "Category1";
			//	const category2Val = "Category2";
			//	let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

			//	let typeManager = DataForTests.createFullTypeManagerForNodes();
			//	let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);
			//	let modelType1 = typeManager.getClassInfo(DataForTests.SimilarEntity1);
			//	let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity1, id1Val, [category1Val]);
			//	testItem.map(nodeMapper1);

			//	let modelType2 = typeManager.getClassInfo(DataForTests.SimilarEntity2);
			//	let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity2, id2Val, [category1Val]);
			//	testItem.map(nodeMapper2);

			//	let created1 = testItem.createByModel(modelType1, null, id1Val+"_ID", null);
			//	this.isNotNull(created1);
			//	this.areIdentical(created1.getTypeInfo(), nodeType);
			//	this.areIdentical(created1.ID, id1Val + "_ID");
			//	this.isNull(created1.Parent);
			//	let created2 = testItem.createByModel(modelType2, null, id2Val+"_ID", created1);
			//	this.isNotNull(created2);
			//	this.areIdentical(created2.getTypeInfo(), nodeType);
			//	this.areIdentical(created2.ID, id2Val + "_ID");
			//	this.areIdentical(created2.Parent, created1);
			//}


			//public createByModel_NoCategory_NoMatch()
			//{
			//	const id1Val = "ID1";
			//	const id2Val = "ID2";
			//	const category1Val = "Category1";
			//	const category2Val = "Category2";
			//	let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

			//	let typeManager = DataForTests.createFullTypeManagerForNodes();
			//	let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);
			//	let modelType1 = typeManager.getClassInfo(DataForTests.SimilarEntity1);
			//	let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity1, id1Val, [category1Val]);
			//	testItem.map(nodeMapper1);

			//	let modelType2 = typeManager.getClassInfo(DataForTests.SimilarEntity2);
			//	let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity2, id2Val, [category1Val]);
			//	testItem.map(nodeMapper2);

			//	let anotherModelType = typeManager.getClassInfo(viewSOC.Rule);

			//	let created1 = testItem.createByModel(anotherModelType, null, id1Val+"_ID", null);
			//	this.isNull(created1);
			//	let created2 = testItem.createByModel(anotherModelType, null, id2Val+"_ID", null);
			//	this.isNull(created2);
			//}

			//public createByModel_Category_Match()
			//{
			//	const id1Val = "ID1";
			//	const id2Val = "ID2";
			//	const id3Val = "ID3";
			//	const category1Val = "Category1";
			//	const category2Val = "Category2";
			//	const category3Val = "Category3";
			//	let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

			//	let typeManager = DataForTests.createFullTypeManagerForNodes();
			//	let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);
			//	let modelType1 = typeManager.getClassInfo(DataForTests.SimilarEntity1);
			//	let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity1, id1Val, [category1Val]);
			//	testItem.map(nodeMapper1);

			//	let modelType2 = typeManager.getClassInfo(DataForTests.SimilarEntity2);
			//	let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity2, id2Val, [category2Val]);
			//	testItem.map(nodeMapper2);
			//	let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity2, id3Val, [category3Val]);
			//	testItem.map(nodeMapper3);

			//	let created1 = testItem.createByModel(modelType1, category1Val, id1Val+"_ID", null);
			//	this.isNotNull(created1);
			//	this.areIdentical(created1.getTypeInfo(), nodeType);
			//	this.areIdentical(created1.ID, id1Val + "_ID");
			//	this.isNull(created1.Parent);

			//	let created2 = testItem.createByModel(modelType2, category2Val, id2Val+"_ID", created1);
			//	this.isNotNull(created2);
			//	this.areIdentical(created2.getTypeInfo(), nodeType);
			//	this.areIdentical(created2.ID, id2Val + "_ID");
			//	this.areIdentical(created2.Parent, created1);

			//	let created3 = testItem.createByModel(modelType2, category3Val, id3Val+"_ID", created2);
			//	this.isNotNull(created3);
			//	this.areIdentical(created3.getTypeInfo(), nodeType);
			//	this.areIdentical(created3.ID, id3Val + "_ID");
			//	this.areIdentical(created3.Parent, created2);
			//}

			//public createByModel_Category_NoMatch()
			//{
			//	const id1Val = "ID1";
			//	const id2Val = "ID2";
			//	const id3Val = "ID3";
			//	const category1Val = "Category1";
			//	const category2Val = "Category2";
			//	const category3Val = "Category3";
			//	let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();

			//	let typeManager = DataForTests.createFullTypeManagerForNodes();
			//	let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);
			//	let modelType1 = typeManager.getClassInfo(DataForTests.SimilarEntity1);
			//	let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity1, id1Val, [category1Val]);
			//	testItem.map(nodeMapper1);

			//	let modelType2 = typeManager.getClassInfo(DataForTests.SimilarEntity2);
			//	let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity2, id2Val, [category2Val]);
			//	testItem.map(nodeMapper2);
			//	let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, DataForTests.SimilarEntity2, id3Val, [category3Val]);
			//	testItem.map(nodeMapper3);

			//	let created1 = testItem.createByModel(modelType1, category1Val + "DIFFERENT", id1Val+"_ID", null);
			//	this.isNull(created1);

			//	let created2 = testItem.createByModel(modelType2, category2Val + "DIFFERENT", id2Val+"_ID", null);
			//	this.isNull(created2);

			//	let created3 = testItem.createByModel(modelType2, category3Val + "DIFFERENT", id3Val+"_ID", null);
			//	this.isNull(created3);
			//}

			public clone_Empty()
			{
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>();
				let clone = testItem.clone();
				this.isTrue(clone instanceof viewSOC.IdentityFactory);
				this.isNull(clone.ID);
				this.areIdentical(clone.getMappers().count(), 0);
			}

			public clone()
			{
				const factoryIDval = "ID";
				const id1Val = "ID1";
				const id2Val = "ID2";
				const id3Val = "ID3";
				let testItem = new viewSOC.IdentityFactory<viewSOC.INode>(factoryIDval);

				let typeManager = DataForTests.createFullTypeManagerForNodes();
				let nodeType = typeManager.getClassInfo(DataForTests.TestNodeClassWithInterface1);

				let nodeMapper1 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id1Val);
				testItem.map(nodeMapper1);
				let nodeMapper2 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id2Val);
				testItem.map(nodeMapper2);
				let nodeMapper3 = new viewSOC.IdentityMapper<viewSOC.INode>(DataForTests.TestNodeClassWithInterface1, null, id3Val);
				testItem.map(nodeMapper3);

				let clone = testItem.clone();
				this.isTrue(clone instanceof viewSOC.IdentityFactory);
				this.areIdentical(clone.ID, factoryIDval);
				this.areIdentical(clone.getMappers().count(), 3);
				this.areIdentical(clone.getMappers().at(0), nodeMapper1);
				this.areIdentical(clone.getMappers().at(1), nodeMapper2);
				this.areIdentical(clone.getMappers().at(2), nodeMapper3);
			}

		}
	}
}