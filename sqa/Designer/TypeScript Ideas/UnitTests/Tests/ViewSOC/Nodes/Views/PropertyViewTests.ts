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
	export namespace PropertyViewTests
	{
		const localNamespace = 'Tests.PropertyViewTests';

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

		export class FieldViewForNumber extends viewSOC.FieldView<number>
		{

			protected updateElementWithValue(element: JQuery, value: number)
			{
				element.empty().text(value.toString());
			}

		}

		export class FieldViewForString extends viewSOC.FieldView<string>
		{
			protected updateElementWithValue(element: JQuery, value: string)
			{
				element.empty().text(value.toString());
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
		let _entity1TypeInfo = new viewSOC.ClassInfo(_typeManager, localNamespace, TestEntity1, 'viewSOC', null, viewSOC.ParameterlessCreator);
		let _propertyInfoNameEntity1 = viewSOC.PropertyInfo.define(TestEntity1, 'Name', String);
		let _propertyInfoValueEntity1 =viewSOC.PropertyInfo.define(TestEntity1, 'Value', Number);
		let _entity1ExtendedTypeInfo = new viewSOC.ClassInfo(_typeManager, localNamespace, TestEntity1Extended, null, null,
			viewSOC.ParameterlessCreator);
		let _propertyInfoNameEntity1Extended =viewSOC.PropertyInfo.define(TestEntity1Extended, 'NameChild', String);
		let _propertyInfoValueEntity1Extended =viewSOC.PropertyInfo.define(TestEntity1Extended, 'ValueChild', Number);
		let _entity2TypeInfo = new viewSOC.ClassInfo(_typeManager, localNamespace, TestEntity2, 'viewSOC', null,
			viewSOC.ParameterlessCreator);
		let _propertyInfoNameEntity2 =viewSOC.PropertyInfo.define(TestEntity2, 'Name2', String);
		let _propertyInfoValueEntity2 =viewSOC.PropertyInfo.define(TestEntity2, 'Value2', Number);
		let _view1TypeInfo = new viewSOC.ClassInfo(_typeManager,
			localNamespace, TestEntityView1, 'viewSOC', null, viewSOC.EntityViewCreator);
		let _view2TypeInfo = new viewSOC.ClassInfo(_typeManager,
			localNamespace, TestEntityView2, 'viewSOC', null, viewSOC.EntityViewCreator);
		let _view1ExtendedTypeInfo = new viewSOC.ClassInfo(_typeManager,
			localNamespace, TestEntityView1Extended, null, null, viewSOC.EntityViewCreator);
		let _fieldViewForNumberTypeInfo = new viewSOC.ClassInfo(_typeManager,
			localNamespace, FieldViewForNumber, 'viewSOC', null, viewSOC.FieldViewCreator);
		let _fieldViewForStringTypeInfo = new viewSOC.ClassInfo(_typeManager,
			localNamespace, FieldViewForString, 'viewSOC', null, viewSOC.FieldViewCreator);

		export class TestCases extends tsUnit.TestClassExtended 
		{
			public constructor_NullParent()
			{
				let testItem: viewSOC.IPropertyView<any> = null;
				this.doesNotThrow(()=> testItem = new viewSOC.PropertyView(_propertyInfoNameEntity1, "ID", null));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.isNull(testItem.Parent);
				this.isNotNull(testItem.Views);
				this.isNull(testItem.PropertyBusinessLogicRule);
				this.isNull(testItem.PropertyPresentationRule);
				this.isNull(testItem.Html);
				this.areIdentical(_typeManager.getTypeInfo(String), testItem.ModelTypeInfo);
				this.isNull(testItem.DataView);
				this.isNull(testItem.DisplayName);
				this.areIdentical(_propertyInfoNameEntity1, testItem.PropertyInfo);

			}

			public constructor_NullModelInfoParameters_Error()
			{
				this.throws(()=> new FieldViewForNumber(null, "ID", null));
			}

			public constructor_WithParent()
			{
				let parent = new TestEntityView1(_entity1TypeInfo, "PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let testItem: viewSOC.IPropertyView<any> = null;
				this.doesNotThrow(()=> testItem = new viewSOC.PropertyView(_propertyInfoNameEntity1, "ID", parent));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.areIdentical(parent, testItem.Parent);
				this.isNotNull(testItem.Views);
				this.isNull(testItem.PropertyBusinessLogicRule);
				this.isNull(testItem.PropertyPresentationRule);
				this.isNull(testItem.Html);
				this.areIdentical(_typeManager.getTypeInfo(String), testItem.ModelTypeInfo);
				this.isNull(testItem.DataView);
				this.isNull(testItem.DisplayName);
				this.areIdentical(_propertyInfoNameEntity1, testItem.PropertyInfo);
			}

			public constructor_WithTwoEntityBusinessLogicRulesInParent()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let otherEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity2);	// this will NOT be matched
				otherEntityRules.autoFillPropertyRules();
				parent.Context.BusinessLogicRules.add(otherEntityRules);
				let thisEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1);
				let namePropertyRules = new viewSOC.PropertyBusinessLogicRules(_propertyInfoNameEntity1, thisEntityRules);
				let valuePropertyRules = new viewSOC.PropertyBusinessLogicRules(_propertyInfoValueEntity1, thisEntityRules);
				parent.Context.BusinessLogicRules.add(thisEntityRules);

				let testItem: viewSOC.IPropertyView<any> = null;
				this.doesNotThrow(()=> testItem = new viewSOC.PropertyView(_propertyInfoNameEntity1, "ID", parent));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.areIdentical(parent, testItem.Parent);
				this.isNotNull(testItem.Views);
				this.areIdentical(namePropertyRules, testItem.PropertyBusinessLogicRule);
				this.isNull(testItem.PropertyPresentationRule);
				this.areIdentical(_typeManager.getTypeInfo(String), testItem.ModelTypeInfo);
				this.areIdentical(_propertyInfoNameEntity1, testItem.PropertyInfo);
				this.isNull(testItem.DisplayName);
				this.isNull(testItem.DataView);

				let testItem2: viewSOC.IPropertyView<any> = null;
				this.doesNotThrow(()=> testItem2 = new viewSOC.PropertyView(_propertyInfoValueEntity1, "ID2", parent));
				this.isNotNull(testItem2.Context);
				this.isNull(testItem2.Element);
				this.areIdentical('id2', testItem2.ElementID);
				this.isNull(testItem2.Html);
				this.areIdentical("ID2", testItem2.ID);
				this.areIdentical(parent, testItem2.Parent);
				this.isNotNull(testItem2.Views);
				this.areIdentical(valuePropertyRules, testItem2.PropertyBusinessLogicRule);
				this.isNull(testItem2.PropertyPresentationRule);
				this.areIdentical(_typeManager.getTypeInfo(Number), testItem2.ModelTypeInfo);
				this.areIdentical(_propertyInfoValueEntity1, testItem2.PropertyInfo);
				this.isNull(testItem2.DisplayName);
				this.isNull(testItem2.DataView);

			}

			public constructor_WithTwoEntityPresentationRulesInParent()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let otherEntityRules = new viewSOC.EntityPresentationRules(TestEntity2);	// this will NOT be matched
				parent.Context.PresentationRules.add(otherEntityRules);
				let thisEntityRules = new viewSOC.EntityPresentationRules(TestEntity1);
				let namePropertyRules = new viewSOC.PropertyPresentationRules(_propertyInfoNameEntity1, null, thisEntityRules);
				let valuePropertyRules = new viewSOC.PropertyPresentationRules(_propertyInfoValueEntity1, null, thisEntityRules);
				parent.Context.PresentationRules.add(thisEntityRules);

				let testItem: viewSOC.IPropertyView<any> = null;
				this.doesNotThrow(()=> testItem = new viewSOC.PropertyView(_propertyInfoNameEntity1, "ID", parent));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.areIdentical(parent, testItem.Parent);
				this.isNotNull(testItem.Views);
				this.areIdentical(namePropertyRules, testItem.PropertyPresentationRule);
				this.isNull(testItem.PropertyBusinessLogicRule);
				this.areIdentical(_typeManager.getTypeInfo(String), testItem.ModelTypeInfo);
				this.areIdentical(_propertyInfoNameEntity1, testItem.PropertyInfo);
				this.isNull(testItem.DisplayName);
				this.isNull(testItem.DataView);

				let testItem2: viewSOC.IPropertyView<any> = null;
				this.doesNotThrow(()=> testItem2 = new viewSOC.PropertyView(_propertyInfoValueEntity1, "ID2", parent));
				this.isNotNull(testItem2.Context);
				this.isNull(testItem2.Element);
				this.areIdentical('id2', testItem2.ElementID);
				this.isNull(testItem2.Html);
				this.areIdentical("ID2", testItem2.ID);
				this.areIdentical(parent, testItem2.Parent);
				this.isNotNull(testItem2.Views);
				this.areIdentical(valuePropertyRules, testItem2.PropertyPresentationRule);
				this.isNull(testItem2.PropertyBusinessLogicRule);
				this.areIdentical(_typeManager.getTypeInfo(Number), testItem2.ModelTypeInfo);
				this.areIdentical(_propertyInfoValueEntity1, testItem2.PropertyInfo);
				this.isNull(testItem2.DisplayName);
				this.isNull(testItem2.DataView);

			}

	
			public create_NoTemplate()
			{
				let parent = new ParentEntityViewTests("PARENT", null);
				Mocks.MockViews.addAutoGenerateIDService(parent.Context);
				let thisEntityRules = new viewSOC.EntityBusinessLogicRules(TestEntity1);
				thisEntityRules.autoFillPropertyRules();
				parent.Context.BusinessLogicRules.add(thisEntityRules);

				let factory = new viewSOC.IdentityFactory<viewSOC.IView>();
				parent.Context.Factories.push(factory);
				factory.map(new viewSOC.ViewMapper(FieldViewForNumber, Number));
				factory.map(new viewSOC.ViewMapper(FieldViewForString, String));
				factory.map(new viewSOC.ViewMapper(viewSOC.PropertyView));

				let testItem = new TestEntityView1(_entity1TypeInfo, "ID", parent);
				testItem.Html = '<span token="Name"></span> separator <span token="Value"></span>';
				let element = testItem.create();
				this.isNotNull(element);
				let nameView = testItem.PropertyViews['Name'];
				this.isNotUndefined(nameView);
				let valueView = testItem.PropertyViews['Value'];
				this.isNotUndefined(valueView);
				let resultHtml = element[0].outerHTML;
				this.areIdentical('<span><span class="PropertyView" id="AUTOGENID1"><span><span class="FieldViewForString" id="AUTOGENID2"></span></span></span> separator <span class="PropertyView" id="AUTOGENID3"><span><span class="FieldViewForNumber" id="AUTOGENID4"></span></span></span></span>', resultHtml);

				this.isNotNull(nameView.DataView);
				this.isNotNull(valueView.DataView);
			}

		}
	}
}