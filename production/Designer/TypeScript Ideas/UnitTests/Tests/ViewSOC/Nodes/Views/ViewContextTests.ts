/// <reference path="../../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/IView.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/TemplateResolver.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/ViewContext.ts" />
/// <reference path="../../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../../tsUnit/tsUnitExtensions.ts" />

namespace Tests
{
	export namespace ViewContextTests
	{
		const localNamespace = 'Tests.ViewContextTests';

		export class TestCases extends tsUnit.TestClassExtended 
		{
			public constructor_WithNullParameters()
			{
				let testItem: viewSOC.IViewContext<viewSOC.IView> = null;
				this.doesNotThrow(()=> testItem = new viewSOC.ViewContext<viewSOC.IView>(null));
				this.isNull(testItem.Parent);
				this.areIdentical('', testItem.IDPrefix);
				this.isNotNull(testItem.Factories);
				this.areIdentical(0, testItem.Factories.count());
				this.isNotNull(testItem.BusinessLogicRules);
				this.areIdentical(0, testItem.BusinessLogicRules.count());
				this.isNotNull(testItem.PresentationRules);
				this.areIdentical(0, testItem.PresentationRules.count());
			}
			public constructor_WithParentAndID()
			{
				let parent = new viewSOC.ViewContext<viewSOC.IView>(null);
				let testItem: viewSOC.IViewContext<viewSOC.IView> = null;
				this.doesNotThrow(()=> testItem = new viewSOC.ViewContext<viewSOC.IView>(parent, "ID"));
				this.areIdentical(parent, testItem.Parent);
				this.areIdentical('ID', testItem.IDPrefix);
				this.isNotNull(testItem.Factories);
				this.areIdentical(0, testItem.Factories.count());
				this.isNotNull(testItem.BusinessLogicRules);
				this.areIdentical(0, testItem.BusinessLogicRules.count());
				this.isNotNull(testItem.PresentationRules);
				this.areIdentical(0, testItem.PresentationRules.count());
			}

			public getService_WithoutParent()
			{
				let testItem = new viewSOC.ViewContext<viewSOC.IView>(null);
				testItem.addService("SERVICE1", "VALUE");
				this.areIdentical("VALUE", testItem.getService("SERVICE1"));
			}

			public getService_InParent()
			{
				let parent = new viewSOC.ViewContext<viewSOC.IView>(null);
				parent.addService("SERVICE1", "VALUE");
				let testItem = new viewSOC.ViewContext<viewSOC.IView>(parent);
				this.areIdentical("VALUE", testItem.getService("SERVICE1"));
			}

			public getMapper_WithoutParent()
			{
				class TestView extends viewSOC.FieldView<number>
				{
					protected updateElementWithValue(element: JQuery, value: number)
					{
					}

				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestView, 'viewSOC', null, viewSOC.ViewCreator);

				let testItem = new viewSOC.ViewContext<viewSOC.IView>(null);
				let factory = new viewSOC.IdentityFactory<viewSOC.IView>();
				testItem.Factories.push(factory);
				this.areIdentical(1, testItem.Factories.count());
				let mapper = new viewSOC.ViewMapper(TestView, null, "ID");
				factory.map(mapper);

				this.areIdentical(mapper, testItem.getMapper(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("ID"))));
			}

			public getMapper_InParent()
			{
				class TestView extends viewSOC.FieldView<number>
				{
					protected updateElementWithValue(element: JQuery, value: number)
					{
					}

				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestView, 'viewSOC', null, viewSOC.ViewCreator);

				let parent = new viewSOC.ViewContext<viewSOC.IView>(null);
				let testItem = new viewSOC.ViewContext<viewSOC.IView>(parent);
				let factory = new viewSOC.IdentityFactory<viewSOC.IView>();
				parent.Factories.push(factory);
				let mapper = new viewSOC.ViewMapper(TestView, null, "ID");
				factory.map(mapper);
				this.areIdentical(mapper, testItem.getMapper(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("ID"))));
			}

			public findBusinessLogicRule_WithoutParent_MatchID_Success()
			{
				class TestRule extends viewSOC.Rule implements viewSOC.IBusinessLogicRule
				{

				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestRule, 'viewSOC', [viewSOC.InterfaceID_IBusinessLogicRule],
					viewSOC.RuleCreator);

				let testItem = new viewSOC.ViewContext<viewSOC.IView>(null);
				let rule1 = new TestRule("ID1");
				let rule2 = new TestRule("ID2");
				testItem.BusinessLogicRules.add(rule1);
				testItem.BusinessLogicRules.add(rule2);
				this.areIdentical(2, testItem.BusinessLogicRules.count());

				let findResult1 = testItem.findBusinessLogicRule(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("ID1")));
				this.isNotNull(findResult1);
				this.areIdentical(rule1, findResult1);
				let findResult2 = testItem.findBusinessLogicRule(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("ID2")));
				this.isNotNull(findResult2);
				this.areIdentical(rule2, findResult2);
				let findResult = testItem.findBusinessLogicRule(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("UNKNOWN")));
				this.isNull(findResult);

			}

			public findBusinessLogicRule_InParent_MatchID_Success()
			{
				class TestRule extends viewSOC.Rule implements viewSOC.IBusinessLogicRule
				{

				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestRule, 'viewSOC', [viewSOC.InterfaceID_IBusinessLogicRule],
					viewSOC.RuleCreator);

				let parent = new viewSOC.ViewContext<viewSOC.IView>(null);
				let testItem = new viewSOC.ViewContext<viewSOC.IView>(parent);
				let rule1 = new TestRule("ID1");
				let rule2 = new TestRule("ID2");
				parent.BusinessLogicRules.add(rule1);
				parent.BusinessLogicRules.add(rule2);
				this.areIdentical(2, parent.BusinessLogicRules.count());

				let findResult1 = testItem.findBusinessLogicRule(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("ID1")));
				this.isNotNull(findResult1);
				this.areIdentical(rule1, findResult1);
				let findResult2 = testItem.findBusinessLogicRule(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("ID2")));
				this.isNotNull(findResult2);
				this.areIdentical(rule2, findResult2);
				let findResult3 = testItem.findBusinessLogicRule(new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher("UNKNOWN")));
				this.isNull(findResult3);

			}
			public findPresentationRule_WithoutParent_MatchID_Success()
			{
				class TestRule extends viewSOC.PresentationRule
				{

				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestRule, 'viewSOC', [viewSOC.InterfaceID_IBusinessLogicRule],
					viewSOC.PresentationRuleCreator);

				let testItem = new viewSOC.ViewContext<viewSOC.IView>(null);
				let viewTypeInfo = viewSOC.TypeInfo.retrieveTypeInfo(viewSOC.View);
				let rule1 = new TestRule(viewTypeInfo, "ID1");
				let rule2 = new TestRule(viewTypeInfo, "ID2");
				testItem.PresentationRules.add(rule1);
				testItem.PresentationRules.add(rule2);
				this.areIdentical(2, testItem.PresentationRules.count());

				let resultType = typeManager.getInterfaceInfo(viewSOC.InterfaceID_IRule);
				let findResult1 = testItem.findPresentationRule(new viewSOC.IdentityMatch(resultType, new viewSOC.IDMatcher("ID1")));
				this.isNotNull(findResult1);
				this.areIdentical(rule1, findResult1);
				let findResult2 = testItem.findPresentationRule(new viewSOC.IdentityMatch(resultType, new viewSOC.IDMatcher("ID2")));
				this.isNotNull(findResult2);
				this.areIdentical(rule2, findResult2);
				let findResult3 = testItem.findPresentationRule(new viewSOC.IdentityMatch(resultType, new viewSOC.IDMatcher("UNKNOWN")));
				this.isNull(findResult3);

			}

			public findPresentationRule_InParent_MatchID_Success()
			{
				class TestRule extends viewSOC.PresentationRule
				{

				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestRule, 'viewSOC', [viewSOC.InterfaceID_IBusinessLogicRule],
					viewSOC.PresentationRuleCreator);

				let parent = new viewSOC.ViewContext<viewSOC.IView>(null);
				let testItem = new viewSOC.ViewContext<viewSOC.IView>(parent);
				let viewTypeInfo = viewSOC.TypeInfo.retrieveTypeInfo(viewSOC.View);
				let rule1 = new TestRule(viewTypeInfo, "ID1");
				let rule2 = new TestRule(viewTypeInfo, "ID2");
				parent.PresentationRules.add(rule1);
				parent.PresentationRules.add(rule2);
				this.areIdentical(2, parent.PresentationRules.count());

				let resultType = typeManager.getInterfaceInfo(viewSOC.InterfaceID_IRule);
				let findResult1 = testItem.findPresentationRule(new viewSOC.IdentityMatch(resultType, new viewSOC.IDMatcher("ID1")));
				this.isNotNull(findResult1);
				this.areIdentical(rule1, findResult1);
				let findResult2 = testItem.findPresentationRule(new viewSOC.IdentityMatch(resultType, new viewSOC.IDMatcher("ID2")));
				this.isNotNull(findResult2);
				this.areIdentical(rule2, findResult2);
				let findResult = testItem.findPresentationRule(new viewSOC.IdentityMatch(resultType, new viewSOC.IDMatcher("UNKNOWN")));
				this.isNull(findResult);

			}
		}
	}
}