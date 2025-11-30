/* eslint no-var:0 */
/* eslint no-undef:0 */
/*--------------------------------------------------------------------------
Purpose:
Converts a string representing a date pattern or number into a number. 
The resulting number is usable in JavaScript compare operations.
The conversion depends on the ConditionDateElements enum value passed into dateElements.

'DATE'		- string must match MM/dd/yyyy pattern
'MONTH'		- string must match either MM/dd/yyyy pattern (where its month is used)
		or a number from 1 to 12 representing the month.
'DAYOFWEEK' - string must match MM/dd/yyyy pattern (where the day of week is
		resolved from the date) or a number from 1 to 7, where 1 is Sunday
'MONTHYEAR' - string must match MM/dd/yyyy pattern (where MM and yyyy are used)
		or MM/yyyy pattern.
'MONTHDAY'	- string must match MM/dd/yyyy pattern (where MM and dd are used)
		or MM/dd pattern.
'DAYINMONTH'- string must match MM/dd/yyyy pattern (where dd is used)
		or a number from 1 to 31 representing the day of month.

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
Date.ResolveDateStringValue = function resolveDateStringValue(dateString, dateElements) {
    function stringToDate(orig) {
        var nd = null;
        try {
            // requires this format: MM/dd/yyyy.
			// It is legal to include a time of day string following,
			// so long as it is separated by a space or 'T' (part of the UTC format).
			// However, that time of day is ignored here.
            var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:$|\s\d|T\d)/.exec(orig);
            if (m && m.length) {
                var y = parseInt(m[3], 10);
                var mth = parseInt(m[1], 10) - 1;
                var d = parseInt(m[2], 10);
                nd = new Date(y, mth, d);
                if (isNaN(nd.getHours()))
                    return null;
                // Date constructor allows months and days out of range, shifting the output date.
                // We don't allow that.
                if ((nd.getFullYear() === y) &&
                      (nd.getMonth() === mth) &&
                      (nd.getDate() === d))
                    return nd;
            }
        }
        catch (ex) {
        }
        return null;
    }
    _ENTER('Date.ResolveDateStringValue');
    try {
        var asString = dateString;
        var asDate = stringToDate(asString);
        var asNumber = null;
        if (/^\-?\d+$/.test(asString))
            asNumber = asNumber ? asNumber : parseInt(asString, 10);

        var m;
        switch (dateElements) {
            case 'DATE':
                if (asDate)
                    return asDate.valueOf();
                break;
            case 'MONTH':
                // the values for month from the ConditionValues are 1..12
                // whereas the value from getMonth() is 0..11.
                if (asDate)
                    return asDate.getMonth();
                if (asNumber && (asNumber >= 1) && (asNumber <= 12))
                    return asNumber - 1;
                break;
            case 'DAYOFWEEK':
                // the values for month from the ConditionValues are 1..7
                // whereas the value from getMonth() is 0..6.
                if (asDate)
                    return asDate.getDay();
                if (asNumber && (asNumber >= 1) && (asNumber <= 7))
                    return asNumber - 1;
                break;
            case 'MONTHYEAR':
                if (asDate)
                    return asDate.getMonth() + asDate.getFullYear() * 12;
                m = /^(\d{1,2})\/(\d{4})$/.exec(asString);
                if (m && m.length) {
                    asNumber = parseInt(m[1], 10) - 1;
                    if (asNumber >= 0 && asNumber < 12)
                        return asNumber + parseInt(m[2], 10) * 12;
                }
                break;
            case 'MONTHDAY':
                if (!asDate)
                    asDate = stringToDate(asString + '/2000'); // MM/dd + /yyyy, where year is leap year
                if (asDate)
                    return asDate.getDate() + asDate.getMonth() * 100;
                break;
            case 'DAYINMONTH':
                if (asDate)
                    return asDate.getDate();
                if (asNumber && (asNumber >= 1) && (asNumber <= 31))
                    return asNumber;
                break;
        }
        throw new Error('String from a Definition or ConditionValue is not valid in a Date Expression. String value:' + asString);
    }
    finally {
        _EXIT('Date.ResolveDateStringValue');
    }
};