/// <reference path="./../../tsUnit/tsUnit_ES6_Custom.ts" />

/*
Add each test to this function
*/

function VersionDifferences_Collections(t: tsUnit.Test)
{
	t.addTestClass(new Tests.VersionDiff.Widgets.WidgetFactoryTests.UnitTests(), "WidgetsFactory");
	t.addTestClass(new Tests.VersionDiff.Widgets.EntityDiffResultFactoryResolverTests.UnitTests(), "EntityDiffResultFactoryResolver");
	t.addTestClass(new Tests.VersionDiff.Widgets.DiffFieldTests.UnitTests(), "DiffFields");
	t.addTestClass(new Tests.VersionDiff.Widgets.ConditionExpressionTests.UnitTests(), "ConditionExpression");
	t.addTestClass(new Tests.VersionDiff.Widgets.ConditionGroupTests.UnitTests(), "ConditionGroup");
	t.addTestClass(new Tests.VersionDiff.Widgets.ConditionBlockComponentTests.UnitTests(), "ConditionBlock Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.GoToComponentTests.UnitTests(), "GoTo Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.NoteComponentTests.UnitTests(), "Note Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.LoopBlockComponentTests.UnitTests(), "LoopBlock Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.ModuleActionComponentTests.UnitTests(), "ModuleAction Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.ModuleCaseComponentTests.UnitTests(), "ModuleCase Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.OtherwiseComponentTests.UnitTests(), "Otherwise Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.QuestionComponentTests.UnitTests(), "Question Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.ScriptSnippetComponentTests.UnitTests(), "ScriptSnippet Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.StatementComponentTests.UnitTests(), "Statement Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.TransferComponentTests.UnitTests(), "Transfer Component");
	t.addTestClass(new Tests.VersionDiff.Widgets.TreeNodeWidgetTests.UnitTests(), "TreeNode widgets");
	t.addTestClass(new Tests.VersionDiff.DiffResults.FactoryTests.UnitTests(), "DiffResultsFactory");
	t.addTestClass(new Tests.VersionDiff.DiffResults.AllTypesTests.UnitTests(), "All Diff Result types");

}

function VersionDifferences_RunAll()
{
	let t = new tsUnit.Test();
	VersionDifferences_Collections(t);
	t.run();
	t.showResults('results');
}