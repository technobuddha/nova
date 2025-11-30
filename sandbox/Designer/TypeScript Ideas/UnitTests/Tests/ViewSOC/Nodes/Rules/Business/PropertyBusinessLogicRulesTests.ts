/// <reference path="../../../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/IRule.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/IRuleWithChildren.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/Business/IBusinessLogicRule.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/Business/IPropertyBusinessLogicRules.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/Business/IEntityBusinessLogicRules.ts" />
/// <reference path="../../../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace PropertyBusinessLogicRulesTests
	{

		export class TestEntity1 extends viewSOC.TypedClass
		{
			constructor()
			{
				super();
				this.Property1 = "ORIGINAL";
				this.Property2 = 0;
			}
			public Property1: String;
			public Property2: Number;
		}

		export class TestEntity1Extended extends TestEntity1
		{
			constructor()
			{
				super();
				this.Property3 = false;
			}
			public Property3: Boolean;
		}

		let _typeManager = new viewSOC.TypeManager(viewSOC.MemberResolver.Default);
		let testEntity1Info = new viewSOC.ClassInfo(_typeManager, "Tests", TestEntity1, "viewSOC", null, viewSOC.ParameterlessCreator);
		let property1Info = viewSOC.PropertyInfo.define(TestEntity1, "Property1", String);
		let property2Info = viewSOC.PropertyInfo.define(TestEntity1, "Property2", Number);
		let testEntity1ExtendedInfo = new viewSOC.ClassInfo(_typeManager, "Tests", TestEntity1Extended, null, null, viewSOC.ParameterlessCreator);
		let property3Info = viewSOC.PropertyInfo.define(TestEntity1Extended, "Property3", Boolean);


		export class TestCases extends tsUnit.TestClassExtended {

			public constructor_validParameters_UsingModelType()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1);
				let propertyModelInfo = _typeManager.getPrimitiveInfo(String);
				let testItem: viewSOC.PropertyBusinessLogicRules = null;
				this.doesNotThrow(()=>  testItem = new viewSOC.PropertyBusinessLogicRules(property1Info, entityRules));
				this.areIdentical("Tests.TestEntity1.Property1", testItem.ID);
				this.areIdentical("", testItem.DefaultValue);
				this.areIdentical(propertyModelInfo, testItem.ModelTypeInfo);
				this.areIdentical(entityRules, testItem.Parent);
				this.areIdentical("Property1", testItem.PropertyName);
				this.isNotNull(testItem.Rules);
				this.areIdentical(0, testItem.Rules.count());
				this.areIdentical(1, entityRules.PropertyRules.count());
			}

			public constructor_nullEntity()
			{
				this.throws(()=>  new viewSOC.PropertyBusinessLogicRules(property1Info, null));
			}
			public constructor_nullPropertyInfo()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1Extended);
				this.throws(()=>  new viewSOC.PropertyBusinessLogicRules(null, entityRules));
			}

			public getAndSetAllPropertyValues_TestEntity1Extended()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1Extended);
				let propertyInfo1 = new viewSOC.PropertyBusinessLogicRules(property1Info, entityRules);
				let propertyInfo2 = new viewSOC.PropertyBusinessLogicRules(property2Info, entityRules);
				let propertyInfo3 = new viewSOC.PropertyBusinessLogicRules(property3Info, entityRules);
				this.areIdentical(3, entityRules.PropertyRules.count());

				let entity1 = new TestEntity1Extended();
				propertyInfo1.setPropertyValue(entity1, "CHANGED");
				propertyInfo2.setPropertyValue(entity1, 10);
				propertyInfo3.setPropertyValue(entity1, true);
				this.areIdentical("CHANGED", entity1.Property1);
				this.areIdentical("CHANGED", propertyInfo1.getPropertyValue(entity1));
				this.areIdentical(10, entity1.Property2);
				this.areIdentical(10, propertyInfo2.getPropertyValue(entity1));
				this.areIdentical(true, entity1.Property3);
				this.areIdentical(true, propertyInfo3.getPropertyValue(entity1));
			}

			//!!setproperty to wrong type error
			public setPropertyValue_InvalidValue_Error()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1Extended);
				let propertyInfo1 = new viewSOC.PropertyBusinessLogicRules(property1Info, entityRules);

				let entity1 = new TestEntity1Extended();
				this.throws(()=>propertyInfo1.setPropertyValue(entity1, 100));	// expected string
			}

			public applyDefaultValue()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1);
				let testItem = new viewSOC.PropertyBusinessLogicRules(property1Info, entityRules);
				testItem.DefaultValue = "DEFAULT";
				this.areIdentical("DEFAULT", testItem.DefaultValue);
				let entity1 = new TestEntity1Extended();
				testItem.applyDefaultValue(entity1);
				this.areIdentical("DEFAULT", testItem.getPropertyValue(entity1));
			}

		}
	}
}