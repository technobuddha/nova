/// <reference path="./../../tsUnit/tsUnit_ES6_Custom.ts" />

/*
Add each test to this function
*/
function _ENTER(msg) {}
function _EXIT(msg) {}
function SAY(msg) {}


function AppFramework_Collections(t: tsUnit.Test)
{
	t.addTestClass(new Tests.AppFramework.ResolveValue.UsingDate.UnitTests(), "ResolveValue(Using Date)");
	t.addTestClass(new Tests.AppFramework.ResolveValue.UsingMonthYear.UnitTests(), "ResolveValue(Using MonthYear)");
	t.addTestClass(new Tests.AppFramework.ResolveValue.UsingMonthDay.UnitTests(), "ResolveValue(Using MonthDay)");
	t.addTestClass(new Tests.AppFramework.ResolveValue.UsingMonth.UnitTests(), "ResolveValue(Using Month)");
	t.addTestClass(new Tests.AppFramework.ResolveValue.UsingDayOfWeek.UnitTests(), "ResolveValue(Using DayOfWeek)");
	t.addTestClass(new Tests.AppFramework.ResolveValue.UsingDayInMonth.UnitTests(), "ResolveValue(Using DayInMonth)");
	t.addTestClass(new Tests.AppFramework.IsDatesDifferenceMatch.IsOperator.UnitTests(), "IsDatesDifferenceMatch('IS')");
	t.addTestClass(new Tests.AppFramework.IsDatesDifferenceMatch.IsAtLeast.UnitTests(), "IsDatesDifferenceMatch('IS AT LEAST')");
	t.addTestClass(new Tests.AppFramework.IsDatesDifferenceMatch.IsWithin.UnitTests(), "IsDatesDifferenceMatch('IS WITHIN')");
	t.addTestClass(new Tests.AppFramework.IsDatesDifferenceMatch.CodeGen.UnitTests(), "IsDatesDifferenceMatch CodeGen");
	t.addTestClass(new Tests.AppFramework.IsDatesWithoutYearDifferenceMatch.IsOperator.UnitTests(), "IsDatesWithoutYearDifferenceMatch('IS')");
//	t.addTestClass(new Tests.AppFramework.IsDatesWithoutYearDifferenceMatch.IsAtLeast.UnitTests(), "IsDatesWithoutYearDifferenceMatch('IS AT LEAST')");
	t.addTestClass(new Tests.AppFramework.IsDatesWithoutYearDifferenceMatch.IsWithin.UnitTests(), "IsDatesWithoutYearDifferenceMatch('IS WITHIN')");
	t.addTestClass(new Tests.AppFramework.IsDatesWithoutYearDifferenceMatch.CodeGen.UnitTests(), "IsDatesWithoutYearDifferenceMatch CodeGen");
	t.addTestClass(new Tests.AppFramework.StdPromptsGroup.MonthStatement.UnitTests(), "StdPrompts.MonthStatement");
	t.addTestClass(new Tests.AppFramework.StdPromptsGroup.SpeakCustomPrompt.UnitTests(), "StdPrompts.SpeakCustomPrompt");
}

function AppFramework_RunAll()
{
	let t = new tsUnit.Test();
	AppFramework_Collections(t);
	t.run();
	t.showResults('results');
}