/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />



interface DateConstructor {
    ResolveDateStringValue(source: string, dateElement: string): number;
}



namespace Tests.AppFramework
{
//	declare function Date.ResolveDateStringValue(source:string, dateElement: string) : number;

    export namespace ResolveValue
	{
		export namespace UsingDate
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
                
				public Valid01012000()
				{
					let compareTo = new Date(2000, 0, 1).valueOf();
                    this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000', 'DATE'));
				}

				public Valid12312099()
				{
					let compareTo = new Date(2099, 11, 31).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12/31/2099', 'DATE'));
				}

				public Valid01012000_OneDigitDay()
				{
					let compareTo = new Date(2000, 0, 1).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/1/2000', 'DATE'));
				}
				public Valid01012000_OneDigitMonth()
				{
					let compareTo = new Date(2000, 0, 1).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1/01/2000', 'DATE'));
				}
				public Valid01012000_OneDigitMonthAndDay()
				{
					let compareTo = new Date(2000, 0, 1).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1/1/2000', 'DATE'));
				}

				public Valid02292000()	// leap year
				{
					let compareTo = new Date(2000, 1, 29).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('02/29/2000', 'DATE'));
				}
				public Valid02282001()	// non-leap year
				{
					let compareTo = new Date(2001, 1, 28).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('02/28/2001', 'DATE'));
				}

				public Valid01012000WithTime12Hr()
				{
					let compareTo = new Date(2000, 0, 1).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000 12:11:10 AM', 'DATE'));
				}
				public Valid01012000WithTime24()
				{
					let compareTo = new Date(2000, 0, 1).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000 23:11:10', 'DATE'));
				}
				public Valid11102016WithTime24()
				{
					let compareTo = new Date(2016, 10, 10).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('11/10/2016 15:05:51', 'DATE'));
				}
				public Valid01012000WithTimeUTC()
				{
					let compareTo = new Date(2000, 0, 1).valueOf();
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000T12:11:10Z', 'DATE'));
				}

				public Invalid00012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('00/01/2000', 'DATE'));
				}

				public Invalid13012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('13/01/2000', 'DATE'));
				}
				public Invalid01322000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/32/2000', 'DATE'));
				}
				public Invalid02302000()	// leap year exceeded
				{
					this.throws(()=> Date.ResolveDateStringValue('02/30/2000', 'DATE'));
				}
				public Invalid02292001()	// non leap year exceeded
				{
					this.throws(()=> Date.ResolveDateStringValue('02/29/2001', 'DATE'));
				}

				public InvalidLeadSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue(' 01/01/2000', 'DATE'));
				}
				public InvalidTrailSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01/2000 ', 'DATE'));
				}
				public Invalid0101()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01', 'DATE'));
				}
				public Invalid012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/2000', 'DATE'));
				}
				public Invalid010120000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01/20000', 'DATE'));
				}
			}
		}
		export namespace UsingMonthYear
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{

				public Valid012000()
				{
					let compareTo = 2000 * 12 + 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/2000', 'MONTHYEAR'));
				}
				public Valid01012000()
				{
					let compareTo = 2000 * 12 + 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000', 'MONTHYEAR'));
				}
				public Valid01312000()
				{
					let compareTo = 2000 * 12 + 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/31/2000', 'MONTHYEAR'));
				}

				public Valid122099()
				{
					let compareTo = 2099 * 12 + 11;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12/2099', 'MONTHYEAR'));
				}
				public Valid12312099()
				{
					let compareTo = 2099 * 12 + 11;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12/31/2099', 'MONTHYEAR'));
				}


				public Valid012000_OneDigitMonth()
				{
					let compareTo = 2000 * 12 + 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1/2000', 'MONTHYEAR'));
				}

				public Invalid002000()
				{
					this.throws(()=> Date.ResolveDateStringValue('00/2000', 'MONTHYEAR'));
				}

				public Invalid132000()
				{
					this.throws(()=> Date.ResolveDateStringValue('13/2000', 'MONTHYEAR'));
				}

				public InvalidLeadSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue(' 01/2000', 'MONTHYEAR'));
				}
				public InvalidTrailSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/2000 ', 'MONTHYEAR'));
				}
				public Invalid0101()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01', 'MONTHYEAR'));
				}
				public Invalid0120000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/20000', 'MONTHYEAR'));
				}
			}
		}
		export namespace UsingMonthDay
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{

				public Valid0101()
				{
					let compareTo = 0 * 100 + 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01', 'MONTHDAY'));
				}
				public Valid01012000()
				{
					let compareTo = 0 * 100 + 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000', 'MONTHDAY'));
				}
				public Valid01312000()
				{
					let compareTo = 0 * 100 + 31;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/31/2000', 'MONTHDAY'));
				}

				public Valid1201()
				{
					let compareTo = 11 * 100 + 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12/01', 'MONTHDAY'));
				}
				public Valid12312099()
				{
					let compareTo = 11 * 100 + 31;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12/31/2099', 'MONTHDAY'));
				}


				public Valid0101_OneDigitMonth()
				{
					let compareTo = 0 * 100 + 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1/01', 'MONTHDAY'));
				}
				public Valid0101_OneDigitDay()
				{
					let compareTo = 0 * 100 + 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/1', 'MONTHDAY'));
				}
				public Valid0101_OneDigitMonthAndDay()
				{
					let compareTo = 0 * 100 + 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1/1', 'MONTHDAY'));
				}

				public Invalid0001()
				{
					this.throws(()=> Date.ResolveDateStringValue('00/01', 'MONTHDAY'));
				}

				public Invalid1310()
				{
					this.throws(()=> Date.ResolveDateStringValue('13/01', 'MONTHDAY'));
				}

				public InvalidLeadSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue(' 01/01', 'MONTHDAY'));
				}
				public InvalidTrailSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01 ', 'MONTHDAY'));
				}
				public Invalid012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/2000', 'MONTHDAY'));
				}
				public Invalid0012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('001/01', 'MONTHDAY'));
				}
			}
		}
		export namespace UsingMonth
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{

				public Valid01012000()
				{
					let compareTo = 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000', 'MONTH'));
				}

				public Valid1()
				{
					let compareTo = 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1', 'MONTH'));
				}
				public Valid01()
				{
					let compareTo = 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01', 'MONTH'));
				}

				public Valid12312099()
				{
					let compareTo = 11;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12/31/2099', 'MONTH'));
				}

				public Valid12()
				{
					let compareTo = 11;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12', 'MONTH'));
				}


				public Invalid00012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('00/01/2000', 'MONTH'));
				}
				public Invalid0()
				{
					this.throws(()=> Date.ResolveDateStringValue('0', 'MONTH'));
				}
				public Invalid00()
				{
					this.throws(()=> Date.ResolveDateStringValue('00', 'MONTH'));
				}

				public Invalid13012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('13/01/2000', 'MONTH'));
				}
				public Invalid13()
				{
					this.throws(()=> Date.ResolveDateStringValue('13', 'MONTH'));
				}
				public Invalid01322000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/32/2000', 'MONTH'));
				}
				public Invalid02302000()	// leap year exceeded
				{
					this.throws(()=> Date.ResolveDateStringValue('02/30/2000', 'MONTH'));
				}
				public Invalid02292001()	// non leap year exceeded
				{
					this.throws(()=> Date.ResolveDateStringValue('02/29/2001', 'MONTH'));
				}

				public InvalidLeadSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue(' 01', 'MONTH'));
				}
				public InvalidTrailSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue('01 ', 'MONTH'));
				}

				public Invalid0101()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01', 'MONTH'));
				}
				public Invalid012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/2000', 'MONTH'));
				}
				public Invalid010120000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01/20000', 'MONTH'));
				}
			}
		}
		export namespace UsingDayOfWeek
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
				// Jan 2, 2000 is a Sunday

				public Valid01022000()
				{
					let compareTo = 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/02/2000', 'DAYOFWEEK'));
				}

				public Valid1()
				{
					let compareTo = 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1', 'DAYOFWEEK'));
				}
				public Valid01()
				{
					let compareTo = 0;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01', 'DAYOFWEEK'));
				}

				public Valid01092000()
				{
					let compareTo = 6;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/08/2000', 'DAYOFWEEK'));
				}

				public Valid7()
				{
					let compareTo = 6;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('7', 'DAYOFWEEK'));
				}


				public Invalid00012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('00/01/2000', 'DAYOFWEEK'));
				}
				public Invalid0()
				{
					this.throws(()=> Date.ResolveDateStringValue('0', 'DAYOFWEEK'));
				}
				public Invalid00()
				{
					this.throws(()=> Date.ResolveDateStringValue('00', 'DAYOFWEEK'));
				}

				public Invalid13012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('13/01/2000', 'DAYOFWEEK'));
				}
				public Invalid8()
				{
					this.throws(()=> Date.ResolveDateStringValue('8', 'DAYOFWEEK'));
				}
				public Invalid01322000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/32/2000', 'DAYOFWEEK'));
				}

				public InvalidLeadSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue(' 1', 'DAYOFWEEK'));
				}
				public InvalidTrailSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue('1 ', 'DAYOFWEEK'));
				}

				public Invalid0101()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01', 'DAYOFWEEK'));
				}
				public Invalid012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/2000', 'DAYOFWEEK'));
				}
				public Invalid010120000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01/20000', 'DAYOFWEEK'));
				}
			}
		}
		export namespace UsingDayInMonth
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{

				public Valid01012000()
				{
					let compareTo = 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01/01/2000', 'DAYINMONTH'));
				}

				public Valid1()
				{
					let compareTo = 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('1', 'DAYINMONTH'));
				}
				public Valid01()
				{
					let compareTo = 1;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('01', 'DAYINMONTH'));
				}

				public Valid12312099()
				{
					let compareTo = 31;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('12/31/2099', 'DAYINMONTH'));
				}

				public Valid31()
				{
					let compareTo = 31;
					this.areIdentical(compareTo, Date.ResolveDateStringValue('31', 'DAYINMONTH'));
				}


				public Invalid00012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('00/01/2000', 'DAYINMONTH'));
				}
				public Invalid0()
				{
					this.throws(()=> Date.ResolveDateStringValue('0', 'DAYINMONTH'));
				}
				public Invalid00()
				{
					this.throws(()=> Date.ResolveDateStringValue('00', 'DAYINMONTH'));
				}
				public InvalidMinus1()
				{
					this.throws(()=> Date.ResolveDateStringValue('-1', 'DAYINMONTH'));
				}

				public Invalid13012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('13/01/2000', 'DAYINMONTH'));
				}
				public Invalid32()
				{
					this.throws(()=> Date.ResolveDateStringValue('32', 'DAYINMONTH'));
				}
				public Invalid01322000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/32/2000', 'DAYINMONTH'));
				}


				public InvalidLeadSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue(' 1', 'DAYINMONTH'));
				}
				public InvalidTrailSpace()
				{
					this.throws(()=> Date.ResolveDateStringValue('1 ', 'DAYINMONTH'));
				}

				public Invalid0101()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01', 'DAYINMONTH'));
				}
				public Invalid012000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/2000', 'DAYINMONTH'));
				}
				public Invalid010120000()
				{
					this.throws(()=> Date.ResolveDateStringValue('01/01/20000', 'DAYINMONTH'));
				}
			}
		}
	}
}


