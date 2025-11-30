/// <reference path="./../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="./Nodes/NodeTests.ts" />

/*
Add each test to this function
*/

function ViewSOC_Collections(t: tsUnit.Test)
{
	t.addTestClass(new Tests.InterfaceInfoTests.TestCases(), "InterfaceInfo");
	t.addTestClass(new Tests.ClassInfoTests.TestCases(), "ClassInfo");
	t.addTestClass(new Tests.PrimitiveInfoTests.TestCases(), "PrimitiveInfo");
	t.addTestClass(new Tests.TypeManagerTests.TestCases(), "TypeManager");
	t.addTestClass(new Tests.PropertyInfoTests.TestCases(), "PropertyInfo");
	t.addTestClass(new Tests.IdentityMatchTests.TestCases(), "IdentityMatch");
	t.addTestClass(new Tests.IdentityMapperTests.TestCases(), "IdentityMapper");
	t.addTestClass(new Tests.IdentityFactoryTests.TestCases(), "IdentityFactory");
	t.addTestClass(new Tests.IdentityFactoriesTests.TestCases(), "IdentityFactories");
	t.addTestClass(new Tests.NodeTests.TestCases(), "Node");
	t.addTestClass(new Tests.ListTests(), "List");
	t.addTestClass(new Tests.StackTests(), "Stack");
	t.addTestClass(new Tests.NodeWithChildrenTests.TestCases(), "NodeWithChildren");
	t.addTestClass(new Tests.NodeContextTests.TestCases(), "NodeContext");
	t.addTestClass(new Tests.ViewContextTests.TestCases(), "ViewContext");
	t.addTestClass(new Tests.TemplateResolverTests.TestCases(), "TemplateResolver");
	t.addTestClass(new Tests.TemplateViewTests.TestCases(), "TemplateView");
	t.addTestClass(new Tests.EntityViewTests.TestCases(), "EntityView");
	t.addTestClass(new Tests.PropertyViewTests.TestCases(), "PropertyView");
	t.addTestClass(new Tests.EntityBusinessLogicRuleTests.TestCases(), "EntityBusinessLogicRules");
	t.addTestClass(new Tests.PropertyBusinessLogicRulesTests.TestCases(), "PropertyBusinessLogicRules");
	t.addTestClass(new Tests.OptionsPresentationRuleTests.TestCases(), "OptionsPresentationRule");
}

function ViewSOC_RunAll()
{
	let t = new tsUnit.Test();
	ViewSOC_Collections(t);
	t.run();
	t.showResults('results');
}