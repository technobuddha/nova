/// <reference path="../../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/IView.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/IEntityView.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/IPropertyView.ts" />
/// <reference path="../../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../../tsUnit/tsUnitExtensions.ts" />

namespace Tests
{
	export namespace EntityViewTests
	{
		export class TestEntity1 extends viewSOC.TypedClass
		{
			public Name: string;
			public Value: number;
		}
		export class TestEntity1Extended extends TestEntity1
		{
			public NameChild: string;
			public ValueChild: number;
		}
		export class TestEntity2 extends viewSOC.TypedClass
		{
			public Name2: string;
			public Value2: number;
		}

		export class TestEntityView1 extends viewSOC.EntityView<TestEntity1>
		{
			constructor(modelTypeInfo: viewSOC.TypeInfo, id?: string, parent?: viewSOC.IView)
			{
				super(modelTypeInfo, id, parent);
			}
		}
		export class TestEntityView1Extended extends viewSOC.EntityView<TestEntity1>
		{
			constructor(modelTypeInfo: viewSOC.TypeInfo, id?: string, parent?: viewSOC.IView)
			{
				super(modelTypeInfo, id, parent);
			}
		}
		export class TestEntityView2 extends viewSOC.EntityView<TestEntity2>
		{
			constructor(modelTypeInfo: viewSOC.TypeInfo, id?: string, parent?: viewSOC.IView)
			{
				super(modelTypeInfo, id, parent);
			}
		}

		export class PropertyViewForNumber extends viewSOC.PropertyView<number>
		{
			protected createElement(elementID: string): JQuery
			{
				return $('<span>').text('number');
			}

			public setValue(value: number)
			{
				this.Element.empty().text(value.toString());
			}
		}

		export class PropertyViewForString extends viewSOC.PropertyView<string>
		{
			protected createElement(elementID: string): JQuery
			{
				return $('<span>').text('string');
			}

			public setValue(value: string)
			{
				this.Element.empty().text(value);
			}
		}

		export class ParentEntityViewTests extends viewSOC.ViewWithChildren
		{
			protected createElement(elementID: string): JQuery
			{
				return this.Views.at(0).create();
			}
		}
		let _typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
		let _entity1TypeInfo = new viewSOC.ClassInfo(_typeManager, 'Tests.EntityViewTests', TestEntity1, 'viewSOC', null, viewSOC.ParameterlessCreator);
		viewSOC.PropertyInfo.define(TestEntity1, 'Name', String);
		viewSOC.PropertyInfo.define(TestEntity1, 'Value', Number);
		let _entity1ExtendedTypeInfo = new viewSOC.ClassInfo(_typeManager, 'Tests.EntityViewTests', TestEntity1Extended, null, null,
			viewSOC.ParameterlessCreator);
		viewSOC.PropertyInfo.define(TestEntity1Extended, 'NameChild', String);
		viewSOC.PropertyInfo.define(TestEntity1Extended, 'ValueChild', Number);
		let _entity2TypeInfo = new viewSOC.ClassInfo(_typeManager, 'Tests.EntityViewTests', TestEntity2, 'viewSOC', null,
			viewSOC.ParameterlessCreator);
		viewSOC.PropertyInfo.define(TestEntity2, 'Name2', String);
		viewSOC.PropertyInfo.define(TestEntity2, 'Value2', Number);
		let _view1TypeInfo = new viewSOC.ClassInfo(_typeManager,
			'Tests.EntityViewTests', TestEntityView1, 'viewSOC', null, viewSOC.EntityViewCreator);
		let _view2TypeInfo = new viewSOC.ClassInfo(_typeManager,
			'Tests.EntityViewTests', TestEntityView2, 'viewSOC', null, viewSOC.EntityViewCreator);
		let _view1ExtendedTypeInfo = new viewSOC.ClassInfo(_typeManager,
			'Tests.EntityViewTests', TestEntityView1Extended, null, null, viewSOC.EntityViewCreator);
		let _propertyViewForNumberTypeInfo = new viewSOC.ClassInfo(_typeManager,
			'Tests.EntityViewTests', PropertyViewForNumber, 'viewSOC', null, viewSOC.PropertyViewCreator);
		let _propertyViewForStringTypeInfo = new viewSOC.ClassInfo(_typeManager,
			'Tests.EntityViewTests', PropertyViewForString, 'viewSOC', null, viewSOC.PropertyViewCreator);

		export class TestCases extends tsUnit.TestClassExtended 
		{
			public constructor_NullParent()
			{
				let testItem: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem = new TestEntityView1(_entity1TypeInfo, "ID", null));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.isNull(testItem.Parent);
				this.isNotNull(testItem.Views);
				this.isNull(testItem.Entity);
				this.isNull(testItem.EntityBusinessLogicRules);
				this.isNull(testItem.EntityPresentationRules);
				this.isNull(testItem.Html);
				this.areIdentical(_entity1TypeInfo, testItem.ModelTypeInfo);
				this.isNotNull(testItem.PropertyViews);

			}

			public constructor_NullModelInfoParameters_Error()
			{
				this.throws(()=> new TestEntityView1(null, "ID", null));
			}

			public constructor_WithParent()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let testItem: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem = new TestEntityView1(_entity1TypeInfo, "ID", parent));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.areIdentical(parent, testItem.Parent);
				this.isNotNull(testItem.Views);
				this.isNull(testItem.Entity);
				this.isNull(testItem.EntityBusinessLogicRules);
				this.isNull(testItem.EntityPresentationRules);
				this.isNull(testItem.Html);
				this.areIdentical(_entity1TypeInfo, testItem.ModelTypeInfo);
				this.isNotNull(testItem.PropertyViews);

			}

			public constructor_WithTwoEntityBusinessLogicRulesInParent()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let otherEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity2);	// this will NOT be matched
				otherEntityRules.autoFillPropertyRules();
				parent.Context.BusinessLogicRules.add(otherEntityRules);
				let thisEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1);
				thisEntityRules.autoFillPropertyRules();
				parent.Context.BusinessLogicRules.add(thisEntityRules);

				let testItem: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem = new TestEntityView1(_entity1TypeInfo, "ID", parent));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.areIdentical(parent, testItem.Parent);
				this.isNotNull(testItem.Views);
				this.isNull(testItem.Entity);
				this.areIdentical(thisEntityRules, testItem.EntityBusinessLogicRules);
				this.isNull(testItem.EntityPresentationRules);
				this.isNull(testItem.Html);
				this.areIdentical(_entity1TypeInfo, testItem.ModelTypeInfo);
				this.isNotNull(testItem.PropertyViews);

				// try with the other one.
				let testItem2: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem2 = new TestEntityView1Extended(_entity2TypeInfo, "ID1Extended", parent));
				this.areIdentical(otherEntityRules, testItem2.EntityBusinessLogicRules);

			}

			public constructor_WithTwoEntityBusinessLogicRulesInParent_NoMatch()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let otherEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1Extended);	// this will NOT be matched
				otherEntityRules.autoFillPropertyRules();
				parent.Context.BusinessLogicRules.add(otherEntityRules);
				let thisEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1);
				thisEntityRules.autoFillPropertyRules();
				parent.Context.BusinessLogicRules.add(thisEntityRules);

				// and a class does not not exist in the parent.
				let testItem2: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem2 = new TestEntityView2(_entity2TypeInfo, "ID2", parent));
				this.isNull(testItem2.EntityBusinessLogicRules);

			}


			public constructor_WithTwoEntityPresentationRulesInParent()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let otherEntityRules = new viewSOC.EntityPresentationRules(TestEntity2);	// this will NOT be matched
				parent.Context.PresentationRules.add(otherEntityRules);
				let thisEntityRules = new viewSOC.EntityPresentationRules(TestEntity1);
				parent.Context.PresentationRules.add(thisEntityRules);

				let testItem: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem = new TestEntityView1(_entity1TypeInfo, "ID", parent));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.areIdentical(parent, testItem.Parent);
				this.isNotNull(testItem.Views);
				this.isNull(testItem.Entity);
				this.areIdentical(thisEntityRules, testItem.EntityPresentationRules);
				this.isNull(testItem.EntityBusinessLogicRules);
				this.isNull(testItem.Html);
				this.areIdentical(_entity1TypeInfo, testItem.ModelTypeInfo);
				this.isNotNull(testItem.PropertyViews);

				// try with the other one.
				let testItem2: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem2 = new TestEntityView1Extended(_entity2TypeInfo, "ID1Extended", parent));
				this.areIdentical(otherEntityRules, testItem2.EntityPresentationRules);

			}

			public constructor_WithTwoEntityPresentationRulesInParent_NoMatch()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let otherEntityRules = new viewSOC.EntityPresentationRules(TestEntity1Extended);	// this will NOT be matched
				parent.Context.PresentationRules.add(otherEntityRules);
				let thisEntityRules = new viewSOC.EntityPresentationRules(TestEntity1);
				parent.Context.PresentationRules.add(thisEntityRules);

				// and a class does not not exist in the parent.
				let testItem2: viewSOC.IEntityView<any> = null;
				this.doesNotThrow(()=> testItem2 = new TestEntityView2(_entity2TypeInfo, "ID2", parent));
				this.isNull(testItem2.EntityPresentationRules);

			}

			public create_TemplateWith2Properties()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let thisEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1);
				thisEntityRules.autoFillPropertyRules();
				parent.Context.BusinessLogicRules.add(thisEntityRules);

				let factory = new viewSOC.IdentityFactory<viewSOC.IView>();
				parent.Context.Factories.push(factory);
				factory.map(new viewSOC.ViewMapper(PropertyViewForNumber,
					Number, 'Number'));
				factory.map(new viewSOC.ViewMapper(PropertyViewForString,
					String, 'String'));

				let testItem = new TestEntityView1(_entity1TypeInfo, "ID", parent);
				testItem.Html = '<span token="Name"></span> separator <span token="Value"></span>';
				this.isNotNull(testItem.PropertyViews);
				let nameView = testItem.PropertyViews['Name'];
				this.isUndefined(nameView);
				let valueView = testItem.PropertyViews['Value'];
				this.isUndefined(valueView);
				this.areIdentical(0, testItem.Views.count());

				let element: JQuery = null;
				this.doesNotThrow(()=> element = testItem.create());
				this.isNotNull(element);
				nameView = testItem.PropertyViews['Name'];
				this.isNotUndefined(nameView);
				valueView = testItem.PropertyViews['Value'];
				this.isNotUndefined(valueView);
				this.areIdentical(2, testItem.Views.count());
				let resultHtml = element[0].outerHTML;
				this.areIdentical('<span><span>string</span> separator <span>number</span></span>', resultHtml);
			}

		}
	}
}