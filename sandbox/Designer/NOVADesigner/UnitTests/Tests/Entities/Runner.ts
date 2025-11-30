/// <reference path="./../../tsUnit/tsUnit_ES6_Custom.ts" />


function Entities_Collections(t: tsUnit.Test)
{
	t.addTestClass(new Tests.Entities.ConditionsTester.ConditionExpression.UnitTests(), "ConditionExpression");
	t.addTestClass(new Tests.Entities.ConditionsTester.ConditionDateExpression.UnitTests(), "ConditionDateExpression");
	t.addTestClass(new Tests.Entities.ConditionsTester.ConditionDateIntervalExpression.UnitTests(), "ConditionDateIntervalExpression");
	t.addTestClass(new Tests.Entities.ConditionsTester.ConditionGroup.UnitTests(), "ConditionGroup");
}

function Entities_RunAll()
{
	let t = new tsUnit.Test();
	Entities_Collections(t);
	t.run();
	t.showResults('results');
}