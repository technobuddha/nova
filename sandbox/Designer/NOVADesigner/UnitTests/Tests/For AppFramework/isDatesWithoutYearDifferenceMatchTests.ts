/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />



interface DateConstructor {
    IsDatesWithoutYearDifferenceMatch(leftTicks: number, rightTicks: number, conditionOperator: string, 
			numOfDaysToCompare: number,
			relationOperator: string) : boolean
}



namespace Tests.AppFramework
{

    export namespace IsDatesWithoutYearDifferenceMatch
	{
		export namespace IsOperator
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
// --- BEFORE -------------------------------------------                
				public Is1DayBeforeTrue_NotLeapYear()
				{// Jan 1, 2001 IS 1 day BEFORE Jan 2, 2001: true
					let left = new Date(2001, 0, 1).valueOf();
					let right = new Date(2001, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeTrue_LeapYear()
				{// Jan 1, 2000 IS 1 day BEFORE Jan 2, 2000: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeOverYearBorderTrue_OutOfLeapYear()
				{// Dec 31, 2000 IS 1 day BEFORE Jan 1, 2001: true
					let left = new Date(2000, 11, 31).valueOf();
					let right = new Date(2001, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeOverYearBorderTrue_IntoLeapYear()
				{// Dec 31, 1999 IS 1 day BEFORE Jan 1, 2000: true
					let left = new Date(1999, 11, 31).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeFalse1()
				{// Jan 1, 2000 IS 1 day BEFORE Jan 3, 2000: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeFalse2()
				{// Jan 1, 2000 IS 1 day BEFORE Jan 1, 2000: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}

				public Is1DayBeforeFalse3()
				{// Jan 2, 2000 IS 1 day BEFORE Jan 1, 2000: false
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeOverYear_False4()
				{// Jan 1, 2000 IS 1 day BEFORE Dec 31, 1999: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(1999, 11, 31).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}

				public Is365DayBeforeTrue2_LeapYear()
				{// Jan 2, 2000 IS 365 days BEFORE Jan 1, 2000: true
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 365, 'BEFORE'));
				}
				public Is364DayBeforeTrue2_NonLeapYear()
				{// Jan 1, 2001 IS 364 days BEFORE Jan 2, 2001: true
					let left = new Date(2001, 0, 2).valueOf();
					let right = new Date(2001, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 364, 'BEFORE'));
				}
				public Is365DayBeforeOverYear_True()
				{// Jan 1, 2000 IS 365 day BEFORE Dec 31, 1999: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(1999, 11, 31).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 365, 'BEFORE'));
				}

				public Feb28to29_IntoLeapYear()
				{// Feb 28, 2015 IS 1 day BEFORE Feb 29, 2016: true
					let left = new Date(2015, 1, 28).valueOf();
					let right = new Date(2016, 1, 29).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Feb28toMar1_NonLeapYear()
				{// Feb 28, 2015 IS 1 day BEFORE Mar 1, 2015: true
					let left = new Date(2015, 1, 28).valueOf();
					let right = new Date(2015, 2, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Feb28toMar1_LeapYear()
				{// Feb 28, 2015 IS 2 days BEFORE Mar 1, 2016: true
					let left = new Date(2015, 1, 28).valueOf();
					let right = new Date(2016, 2, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 2, 'BEFORE'));
				}
				public Feb28to29_IntoLeapYear_2Days_False()
				{// Feb 28, 2015 IS 2 day BEFORE Feb 29, 2016: false
					let left = new Date(2015, 1, 28).valueOf();
					let right = new Date(2016, 1, 29).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 2, 'BEFORE'));
				}
				public Feb28toMar1_NonLeapYear_2Days_False()
				{// Feb 28, 2015 IS 2 days BEFORE Mar 1, 2015: true
					let left = new Date(2015, 1, 28).valueOf();
					let right = new Date(2015, 2, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 2, 'BEFORE'));
				}
				public Feb28toMar1_LeapYear_1Day_false()
				{// Feb 28, 2015 IS 2 days BEFORE Mar 1, 2016: true
					let left = new Date(2015, 1, 28).valueOf();
					let right = new Date(2016, 2, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}


// --- AFTER -----------------------------------------
				public Is1DayAfterTrue_NonLeapYear()
				{// Jan 2, 2001 IS 1 day AFTER Jan 1, 2001: true
					let left = new Date(2001, 0, 2).valueOf();
					let right = new Date(2001, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayAfterTrue_LeapYear()
				{// Jan 2, 2000 IS 1 day AFTER Jan 1, 2000: true
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayAfterOverYearTrue_OutOfLeapYear()
				{// Jan 1, 2001 IS 1 day AFTER Dec 31, 2000: true
					let left = new Date(2001, 0, 1).valueOf();
					let right = new Date(2000, 11, 31).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayAfterOverYearTrue_IntoLeapYear()
				{// Jan 1, 2000 IS 1 day AFTER Dec 31, 1999: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(1999, 11, 31).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayAfterFalse1()
				{// Jan 3, 2000 IS 1 day AFTER Jan 1, 2000: false
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayAfterFalse2()
				{// Jan 1, 2000 IS 1 day AFTER Jan 1, 2000: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}

				public Is1DayAfterFalse3()
				{// Jan 1, 2000 IS 1 day AFTER Jan 2, 2000: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is365DayAfterTrue_LeapYear()
				{// Jan 1, 2000 IS 365 day AFTER Jan 2, 2000: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 365, 'AFTER'));
				}
				public Is364DayAfterTrue_NonLeapYear()
				{// Jan 1, 2001 IS 365 day AFTER Jan 2, 2001: true
					let left = new Date(2001, 0, 1).valueOf();
					let right = new Date(2001, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 364, 'AFTER'));
				}
				public Is365DayAfterTrue_IntoLeapYear()
				{// Dec 31, 1999 IS 365 day AFTER Jan 1, 2000: true
					let left = new Date(1999, 11, 31).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 365, 'AFTER'));
				}
				public Is364DayAfterTrue_OutOfLeapYear()
				{// Dec 31, 2000 IS 364 day AFTER Jan 1, 2001: true
					let left = new Date(2000, 11, 31).valueOf();
					let right = new Date(2001, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 364, 'AFTER'));
				}
// --- BEFORE OR AFTER ----------------------------------------------
				public Is1DayBeforeOrAfterTrue1()
				{// Jan 1, 2000 IS 1 day BEFORE OR AFTER Jan 2, 2000: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterTrue2()
				{// Jan 2, 2000 IS 1 day BEFORE OR AFTER Jan 1, 2000: true
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterTrue1_NonLeapYear()
				{// Jan 1, 2001 IS 1 day BEFORE OR AFTER Jan 2, 2001: true
					let left = new Date(2001, 0, 1).valueOf();
					let right = new Date(2001, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterTrue2_NonLeapYear()
				{// Jan 2, 2001 IS 1 day BEFORE OR AFTER Jan 1, 2001: true
					let left = new Date(2001, 0, 2).valueOf();
					let right = new Date(2001, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterFalse1()
				{// Jan 1, 2000 IS 1 day BEFORE OR AFTER Jan 3, 2000: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterFalse2()
				{// Jan 1, 2000 IS 1 day BEFORE OR AFTER Jan 1, 2000: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterTrue1_IntoLeapYear()
				{// Dec 31, 1999 IS 1 day BEFORE OR AFTER Jan 1, 2000: true
					let left = new Date(1999, 11, 31).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterTrue2_IntoLeapYear()
				{// Jan 1, 2000 IS 1 day BEFORE OR AFTER Dec 31, 1999: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(1999, 11, 31).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}

			}
		}

/* NOT SUPPORTED DUE TO FINITE RANGE OF DATES
		export namespace IsAtLeast
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
// --- BEFORE -------------------------------------------                
                
				public IsAtLeast1DayBeforeTrue1()
				{// Jan 1, 2000 IS AT LEAST 1 day BEFORE Jan 2, 2000: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}
				public IsAtLeast1DayBeforeTrue2()
				{// Jan 1, 2000 IS AT LEAST 1 day BEFORE Jan 3, 2000: true
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}
				public IsAtLeast1DayBeforeFalse1()
				{// Jan 1, 2000 IS AT LEAST 1 day BEFORE Jan 1, 2000: false
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}

				public IsAtLeast1DayBeforeFalse2()
				{// Jan 2, 2000 IS AT LEAST 1 day BEFORE Jan 1, 2000: false
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}
				public IsAtLeast365DayBeforeTrue_LeapYear()
				{// Jan 2, 2000 IS AT LEAST 365 day BEFORE Jan 1, 2000: true
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 365, 'BEFORE'));
				}
				public IsAtLeast364DayBeforeTrue_NotLeapYear()
				{// Jan 2, 2001 IS AT LEAST 364 day BEFORE Jan 1, 2001: true
					let left = new Date(2001, 0, 2).valueOf();
					let right = new Date(2001, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 364, 'BEFORE'));
				}

				public IsAtLeast1DayBeforeTrue_NotLeapYear()
				{// Jan 1, 2001 IS AT LEAST 1 day BEFORE Jan 3, 2001: true
					let left = new Date(2001, 0, 1).valueOf();
					let right = new Date(2001, 0, 3).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}

				public IsAtLeast1DayBeforeTrue_IntoLeapYear()
				{// Dec 31, 1999 IS AT LEAST 1 day BEFORE Jan 1, 2000: true
					let left = new Date(1999, 31, 11).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}
				public IsAtLeast1DayBeforeTrue_OutofLeapYear()
				{// Dec 31, 2000 IS AT LEAST 1 day BEFORE Jan 1, 2001: true
					let left = new Date(2000, 31, 11).valueOf();
					let right = new Date(2001, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}

// --- AFTER -------------------------------------------                

				public IsAtLeast1DayAfterTrue1()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}
				public IsAtLeast1DayAfterTrue2()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}
				public IsAtLeast1DayAfterFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}

				public IsAtLeast1DayAfterFalse2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}

// --- BEFORE OR AFTER -------------------------------------------                

				public IsAtLeast1DayBeforeOrAfterTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterTrue2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterTrue3()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterTrue4()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}

			}
		}
*/

		export namespace IsWithin
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
// --- BEFORE -------------------------------------------                
				public IsWithin1DayBeforeTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}
				public IsWithin1DayBeforeTrue2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}

				public IsWithin1DayBeforeFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}
				public IsWithin1DayBeforeFalse2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}
// --- AFTER -------------------------------------------                

				public IsWithin1DayAfterTrue1()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}
				public IsWithin1DayAfterTrue2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}
				public IsWithin1DayAfterFalse1()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}

				public IsWithin1DayAfterFalse2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}
// --- BEFORE OR AFTER -------------------------------------------                
				public IsWithin1DayBeforeOrAfterTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}
				public IsWithin1DayBeforeOrAfterTrue2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}
				public IsWithin1DayBeforeOrAfterTrue3()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}

				public IsWithin1DayBeforeOrAfterFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}
				public IsWithin1DayBeforeOrAfterFalse2()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}
			}
		}
		export namespace CodeGen
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
				// these code snippets are supposed to be what ConditionDateExpression.ToJS generates
				// for Code Gen.
				/*
					js.AppendFormat("Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue({0}, '{2}')," +
						"Date.ResolveDateStringValue({1}, '{2}'), '{3}', {4}, '{5}')", 
						new Object[] {
							lookup,
							ResolveConditionValue(generator, this.ConditionValues[0]),
							ConditionDateElements.DATE,
							this.ConditionOperator,
							this.NumberOfDays,
							this.RelationOperator });

				*/

				public Date01012000Is10BeforeDate01112000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALIS', 10, 'BEFORE'));
				}

				public Date01112000Is10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALIS', 10, 'AFTER'));
				}

				public Date01012000Is10BeforeDate01022000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/02/2000', 'DATE'), 'DATEINTERVALIS', 10, 'BEFORE'));
				}
				public Date01112000Is10BeforeDate01012000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALIS', 10, 'BEFORE'));
				}
				public Date01012000Is10AfterDate01112000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALIS', 10, 'AFTER'));
				}

/*
				public Date01012000IsAtLeast10BeforeDate01112000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFORE'));
				}
				public Date01012000IsAtLeast10BeforeDate01122000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFORE'));
				}
				public Date01012000IsAtLeast10BeforeDate01102000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/10/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFORE'));
				}

				public Date01112000IsAtLeast10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'AFTER'));
				}
				public Date01122000IsAtLeast10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'AFTER'));
				}
				public Date01102000IsAtLeast10AfterDate01012000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/10/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'AFTER'));
				}
				public Date01012000IsAtLeast10BeforeOrAfterDate01122000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFOREORAFTER'));
				}
				public Date01122000IsAtLeast10BeforeOrAfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFOREORAFTER'));
				}
*/

				public Date01012000IsWithin10BeforeDate01112000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFORE'));
				}
				public Date01012000IsWithin10BeforeDate01102000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/10/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFORE'));
				}
				public Date01012000IsWithin10BeforeDate01122000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFORE'));
				}

				public Date01112000IsWithin10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'AFTER'));
				}
				public Date01122000IsWithin10AfterDate01012000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'AFTER'));
				}
				public Date01102000IsWithin10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/10/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'AFTER'));
				}

				public Date01012000IsWithin10BeforeOrAfterDate01102000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/10/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}
				public Date01102000IsWithin10BeforeOrAfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/10/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}
				public Date01012000IsWithin10BeforeOrAfterDate01122000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}
				public Date01122000IsWithin10BeforeOrAfterDate01012000_False()
				{
					this.isFalse(Date.IsDatesWithoutYearDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}

			}
		}
	}
}


