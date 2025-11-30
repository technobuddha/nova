/// <reference path="./../../tsUnit/tsUnit_ES6_Custom.ts" />


function StyleUtilities_Collections(t: tsUnit.Test)
{
	t.addTestClass(new Tests.Utilities.StyleUtilitiesTester.CssClassDefinitionTests(), "CssClassDefinition");
	t.addTestClass(new Tests.Utilities.StyleUtilitiesTester.ToDictionaryMethodTests(), "ToDictionary Method");
	t.addTestClass(new Tests.Utilities.StyleUtilitiesTester.ToCssMethodTests(), "ToCss Method");
	t.addTestClass(new Tests.Utilities.StyleUtilitiesTester.ExtractFromStyleBlockFunctionTests(), "ExtractFromStyleBlock Function");
}

function StyleUtilities_RunAll()
{
	let t = new tsUnit.Test();
	StyleUtilities_Collections(t);
	t.run();
	t.showResults('results');
}