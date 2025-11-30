/// <reference path="../tsUnit_ES6_Custom.ts" />
/// <reference path="ExtensionTests.ts" />

/*
Add each test to this function
*/

function tsUnitExtensions_Collections(t: tsUnit.Test)
{
	t.addTestClass(new tsUnit.Tests.ExtensionTests(), "tsUnitExtensions");
}

function tsUnitExtensions_RunAll()
{
	let t = new tsUnit.Test();
	tsUnitExtensions_Collections(t);
	t.run();
	t.showResults('results');
}