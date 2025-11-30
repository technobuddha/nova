/* eslint no-var:0 */
/* eslint no-undef:0 */
/*--------------------------------------------------------------------------
Purpose:
Evaluates the elements of a Date Interval Expression to determine if
the input dates match the expression. 
All partial days are rounded up.
* @param leftTicks - Date object's valueOf() result for the date on the left side of the conditionOperator.
* @param rightTicks- Date object's valueOf() result for the date on the right side of the conditionOperator.
* @param numOfDaysToCompare - Number of days that is compared to the result of calculated number of days
* @param conditionOperator - How to compare the calculated NumberOfDays to numOfDaysToCompare
* @param relationOperator - Determines whether to compare if left or right is later.
* @returns true when the inputs match the condition.
Prerequisites:
- Declare _ENTER(msg) and _EXIT(msg) as global functions
---------------------------------------------------------------------------*/
/*=============================================
IMPORTANT
THIS CODE IS A CLONE OF A FUNCTION DEFINED IN APPFRAMEWORK.
THE TWO MUST BE IDENTICAL.
THIS VERSION IS EXPOSED FOR UNIT TESTING.
ANY BUG FIXES OR DESIGN CHANGED HERE MUST BE MIGRATED TO APPFRAMEWORK.
============================================*/
Date.IsDatesDifferenceMatch = function isDatesDifferenceMatch(leftTicks, rightTicks, conditionOperator, 
			numOfDaysToCompare, relationOperator) {

    _ENTER('Date.IsDatesDifferenceMatch');
    try {
		var calcNumOfDays = Date.CalcDaysDifference(leftTicks, rightTicks);
		switch (relationOperator)
		{
			case 'BEFORE':
				if (calcNumOfDays < 0)
					return false;
				break;
			case 'AFTER':
				if (calcNumOfDays > 0)
					return false;
				break;
		}
		var difference = Math.abs(calcNumOfDays) - numOfDaysToCompare;
		switch (conditionOperator)
		{
			case 'DATEINTERVALIS':
				return difference === 0;
			case 'DATEINTERVALISATLEAST':
				return difference >= 0;
			case 'DATEINTERVALISWITHIN':
				return difference <= 0;
			default:
				throw new Error('Unsupported');
		}
    }
    finally {
        _EXIT('Date.IsDatesDifferenceMatch');
    }
};

Date.CalcDaysDifference = function calcDaysDifference(leftTicks, rightTicks)
{
	var left = new Date(leftTicks).getTime();
	var right = new Date(rightTicks).getTime();

	var difference = right - left;
    
	var dayInMS = 1000 * 60 * 60 * 24;
	return Math.round(difference / dayInMS); 
}
