/* eslint no-var:0 */
/* eslint no-undef:0 */
/*--------------------------------------------------------------------------
Purpose:
Evaluates the elements of a Date Interval Expression to determine if
the input dates match the expression. 
Only applies for when omitting the year. (DateIntervalExpression.OmitYear = true)
All partial days are rounded up.
* @param leftTicks - Date object's valueOf() result for the date on the left side of the conditionOperator.
* @param rightTicks- Date object's valueOf() result for the date on the right side of the conditionOperator.
* @param numOfDaysToCompare - Number of days that is compared to the result of calculated number of days
* @param conditionOperator - How to compare the calculated NumberOfDays to numOfDaysToCompare.
  SUPPORTS DATEINTERVALIS and DATEINTERVALISWITHIN, but not DATEINTERVALISATLEAST
  because AT LEAST doesn't work within a finite range.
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
Date.IsDatesWithoutYearDifferenceMatch = function isDatesWithoutYearDifferenceMatch(
	leftTicks, rightTicks, conditionOperator, 
	numOfDaysToCompare, relationOperator) {

    _ENTER('Date.IsDatesWithoutYearDifferenceMatch');
    try {
		var leftDate = new Date(leftTicks);
		var rightDate = new Date(rightTicks);

    	//Convert numOfDaysToCompare from days to ms
    	var dayInMs = 1000 * 60 * 60 * 24;

    	//Programatically get days in year due to leap years
    	var startYear = new Date(rightDate.getFullYear(), 0, 1);
    	var endYear = new Date(rightDate.getFullYear() + 1, 0, 1);
//    	var endYear = new Date(rightDate.getFullYear(), 11, 31);
    	var diff = endYear - startYear;
    	var daysInYear = Math.floor(diff / dayInMs);
//    	console.log('Days In Year: ' + daysInYear);


    	//Convert leftDate to day of year
    	leftDate.setFullYear(rightDate.getFullYear());// fixes issue when on date is during leap year
    	var diff1 = leftDate - startYear;
    	var leftDayInYear = Math.floor(diff1 / dayInMs);
//    	console.log(leftDayInYear);


    	//Convert rightDate to day of year
    	var diff2 = rightDate - startYear;
    	var rightDayInYear = Math.floor(diff2 / dayInMs);
//    	console.log(rightDayInYear);

    	//BEFORE logic
    	if (relationOperator.indexOf('BEFORE') > -1)	// supports both BEFORE and BEFOREANDAFTER
    	{
    		if (leftDayInYear > rightDayInYear) 
				rightDayInYear += daysInYear;//To deal with wrapping around the year
    		var datediff = rightDayInYear - leftDayInYear;
//    		console.log(datediff);

			var result = false;
    		switch (conditionOperator)
    		{
    			case "DATEINTERVALIS":
    				result = datediff === numOfDaysToCompare;
					break;

    			case "DATEINTERVALISWITHIN":
    				result = datediff <= numOfDaysToCompare;
					break;

    			case "DATEINTERVALISATLEAST":
					throw new Error('Not supported');
//    				result = datediff >= numOfDaysToCompare;
//					break;
    		}
			if (result)
				return true;

    	}

    	//AFTER logic
    	if (relationOperator.indexOf("AFTER") > -1) // supports both AFTER and BEFOREANDAFTER
    	{
    		if (rightDayInYear > leftDayInYear) 
				leftDayInYear += daysInYear;//To deal with wrapping around the year
    		datediff = leftDayInYear - rightDayInYear;
//    		console.log(datediff);

    		switch (conditionOperator)
    		{
    			case "DATEINTERVALIS":
    				return datediff === numOfDaysToCompare;

    			case "DATEINTERVALISWITHIN":
    				return datediff <= numOfDaysToCompare

    			case "DATEINTERVALISATLEAST":
					throw new Error('Not supported');
//    				return datediff >= numOfDaysToCompare;
    		}

    	}

		return false;
    }
    finally {
        _EXIT('Date.IsDatesWithoutYearDifferenceMatch');
    }
};
