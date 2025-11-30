/* eslint no-var:0 */
/* eslint no-undef:0 */
/*--------------------------------------------------------------------------
Purpose:
Extension to StdPrompts object to support SpokenAs=Month.
It accepts a string that represents a month and returns the month number (1 to 12) 
in the form of a string.

Recognizes the following patterns:
MM/dd/yyyy
MM/yyyy
MM as a number with optional lead zero
Full month name, case insensitive
Abbrev month name to 3 characters, case insensitive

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
StdPrompts.MonthStatement = function monthStatement(dateString) {

	// Pass in a number. It confirms the value is between 1 and 12.
	// If successful, returns the number as a string.
	// If fails, throws an exception.
	function Validate(num)
	{
		if ((num >= 1) && (num <= 12))
			return num.toString();
		throw new Error('Month number out of range');
	}
    _ENTER('StdPrompts.MonthStatement');
    try {
		// M as a number
        if (/^\d+$/.test(dateString))
            return Validate(parseInt(dateString, 10));

		// MM/yyyy or MM/dd/yyyy
        var m = /^(\d{1,2})(\/\d{1,2})?\/\d{4}$/.exec(dateString);
        if (m && m.length) {
            return Validate(parseInt(m[1], 10));
        }
		var names = {
			'JAN': 1,
			'FEB': 2,
			'MAR': 3,
			'APR': 4,
			'MAY': 5,
			'JUN': 6,
			'JUL': 7,
			'AUG': 8,
			'SEP': 9,
			'OCT': 10,
			'NOV': 11,
			'DEC': 12,
			'JANUARY':	1,
			'FEBRUARY': 2,
			'MARCH':	3,
			'APRIL':	4,
			//'MAY':		5,
			'JUNE':		6,
			'JULY':		7,
			'AUGUST':	8,
			'SEPTEMBER': 9,
			'OCTOBER':	10,
			'NOVEMBER': 11,
			'DECEMBER': 12
		};
		dateString = dateString.toUpperCase();
		if (names[dateString] !== undefined)
			return Validate(names[dateString]);
		throw new Error('Value could not be identified as a month.');
    }
    finally {
        _EXIT('StdPrompts.MonthStatement');
    }
};