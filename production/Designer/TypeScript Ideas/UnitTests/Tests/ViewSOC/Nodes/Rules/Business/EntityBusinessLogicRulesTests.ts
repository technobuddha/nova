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
	export namespace EntityBusinessLogicRuleTests
	{
		export class Entity1 extends viewSOC.TypedClass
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

		export class Entity1Extended extends Entity1
		{
			constructor()
			{
				super();
				this.Property3 = false;
			}
			public Property3: Boolean;
		}

		let _typeManager = new viewSOC.TypeManager(viewSOC.MemberResolver.Default);
		let _entity1Info = new viewSOC.ClassInfo(_typeManager, "Tests.EntityBusinessLogicRuleTests", Entity1, "viewSOC", null, viewSOC.ParameterlessCreator);
		let _property1Info = viewSOC.PropertyInfo.define(Entity1, "Property1", String);
		let _property2Info = viewSOC.PropertyInfo.define(Entity1, "Property2", Number);
		let _entity1ExtendedInfo = new viewSOC.ClassInfo(_typeManager, "Tests.EntityBusinessLogicRuleTests", Entity1Extended, null, null, viewSOC.ParameterlessCreator);
		let _property3Info = viewSOC.PropertyInfo.define(Entity1Extended, "Property3", Boolean);


		export class TestCases extends tsUnit.TestClassExtended {

			public constructor_validParameters_UsingModelType()
			{
				let entityInfo = viewSOC.TypeInfo.retrieveTypeInfo(Entity1);
				let testItem = new viewSOC.EntityBusinessLogicRules(Entity1);
				this.areIdentical(entityInfo, testItem.ModelTypeInfo);
				this.areIdentical(entityInfo.MemberName, testItem.EntityName);

				this.areIdentical(0, testItem.Rules.count());
				this.areIdentical(0, testItem.PropertyRules.count());
			}

			public constructor_validParameters_UsingModelInstance()
			{
				let entity = new Entity1();
				let entityInfo = viewSOC.TypeInfo.retrieveTypeInfo(Entity1);
				let testItem = new viewSOC.EntityBusinessLogicRules(entity);
				this.areIdentical(entityInfo, testItem.ModelTypeInfo);
				this.areIdentical(entityInfo.MemberName, testItem.EntityName);

				this.areIdentical(0, testItem.Rules.count());
				this.areIdentical(0, testItem.PropertyRules.count());
			}

			public constructor_nullEntity()
			{
				this.throws(()=>  new viewSOC.EntityBusinessLogicRules(null));
			}

			public propertyRules_Add()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(Entity1Extended);
				let propertyInfo1 = new viewSOC.PropertyBusinessLogicRules(_property1Info, entityRules);
				let propertyInfo2 = new viewSOC.PropertyBusinessLogicRules(_property2Info, entityRules);
				let propertyInfo3 = new viewSOC.PropertyBusinessLogicRules(_property3Info, entityRules);
				this.areIdentical(3, entityRules.PropertyRules.count());

				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property1"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property2"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property3"));

			}

			public autoFillPropertyRules_NullParameter()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(Entity1Extended);
				entityRules.autoFillPropertyRules();
				this.areIdentical(3, entityRules.PropertyRules.count());

				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property1"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property2"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property3"));
			}

			public autoFillPropertyRules_EmptyArrayParameter()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(Entity1Extended);
				entityRules.autoFillPropertyRules([]);
				this.areIdentical(3, entityRules.PropertyRules.count());

				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property1"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property2"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property3"));
			}

			public autoFillPropertyRules_SpecifyOneName()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(Entity1Extended);
				entityRules.autoFillPropertyRules(["Property1"]);
				this.areIdentical(1, entityRules.PropertyRules.count());

				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property1"));
			}

			public autoFillPropertyRules_SpecifyAllNames()
			{
				let entityRules = new viewSOC.EntityBusinessLogicRules(Entity1Extended);
				entityRules.autoFillPropertyRules(["Property1", "Property2", "Property3"]);
				this.areIdentical(3, entityRules.PropertyRules.count());

				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property1"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property2"));
				this.isNotNull(entityRules.PropertyRules.first(rule => rule.PropertyName === "Property3"));
			}

		}
	}
}