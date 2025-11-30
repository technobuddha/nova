/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />

interface StdPrompts
{
}
interface StdPromptsConstructor {
    new (): StdPrompts;
    prototype: StdPrompts;
    MonthStatement(source: string): string;
}

declare var StdPrompts: StdPromptsConstructor;



namespace Tests.AppFramework
{
	export namespace StdPromptsGroup
	{
		export namespace MonthStatement
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
                
				public Valid_DigitsAs1()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("1"));
				}
				public Valid_DigitsAs12()
				{
					this.areIdentical("12", StdPrompts.MonthStatement("12"));
				}
				public Valid_DigitsAs01()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("01"));
				}
				public Invalid_DigitsAs0()
				{
					this.throws(()=>StdPrompts.MonthStatement("0"));
				}
				public Invalid_DigitsAs00()
				{
					this.throws(()=>StdPrompts.MonthStatement("00"));
				}
				public Valid_DigitsAs001()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("001"));
				}
				public Valid_MonthYearAs012000()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("01/2000"));
				}
				public Valid_MonthYearAs122000()
				{
					this.areIdentical("12", StdPrompts.MonthStatement("12/2000"));
				}
				public Valid_MonthYearAs12000()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("1/2000"));
				}
				public Invalid_MonthYearAs02000()
				{
					this.throws(()=>StdPrompts.MonthStatement("0/2000"));
				}
				public Invalid_MonthYearAs132000()
				{
					this.throws(()=>StdPrompts.MonthStatement("13/2000"));
				}
				public Invalid_MonthYearAsNull2000()
				{
					this.throws(()=>StdPrompts.MonthStatement("/2000"));
				}
				public Invalid_MonthYearAs121234()
				{
					this.throws(()=>StdPrompts.MonthStatement("1/21234"));
				}
				public Invalid_MonthYearAs1221234()
				{
					this.throws(()=>StdPrompts.MonthStatement("12/21234"));
				}

				public Valid_DateAs01012000()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("01/01/2000"));
				}
				public Valid_DateAs12012000()
				{
					this.areIdentical("12", StdPrompts.MonthStatement("12/01/2000"));
				}
				public Valid_DateAs1012000()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("1/01/2000"));
				}
				public Valid_DateAs12322000()
				{	// even though the days is illegal, we only care about the month and the general digit pattern
					this.areIdentical("12", StdPrompts.MonthStatement("12/32/2000"));
				}

				public Invalid_DateAs0012000()
				{
					this.throws(()=>StdPrompts.MonthStatement("0/01/2000"));
				}
				public Invalid_DateAs13012000()
				{
					this.throws(()=>StdPrompts.MonthStatement("13/01/2000"));
				}
				public Invalid_DateAsNull012000()
				{
					this.throws(()=>StdPrompts.MonthStatement("/01/2000"));
				}
				public Invalid_DateAs10121234()
				{
					this.throws(()=>StdPrompts.MonthStatement("1/01/21234"));
				}
				public Invalid_DateAs120121234()
				{
					this.throws(()=>StdPrompts.MonthStatement("12/01/21234"));
				}

				public Valid_FullMonthAsjan()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("jan"));
				}
				public Valid_FullMonthAsJAN()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("JAN"));
				}
				public Valid_FullMonthAsJan()
				{
					this.areIdentical("1", StdPrompts.MonthStatement("Jan"));
				}
				public Valid_FullMonthAsfeb()
				{
					this.areIdentical("2", StdPrompts.MonthStatement("feb"));
				}
				public Valid_FullMonthAsmar()
				{
					this.areIdentical("3", StdPrompts.MonthStatement("mar"));
				}
				public Valid_FullMonthAsapr()
				{
					this.areIdentical("4", StdPrompts.MonthStatement("apr"));
				}
				public Valid_FullMonthAsmay()
				{
					this.areIdentical("5", StdPrompts.MonthStatement("may"));
				}
				public Valid_FullMonthAsjun()
				{
					this.areIdentical("6", StdPrompts.MonthStatement("jun"));
				}
				public Valid_FullMonthAsjul()
				{
					this.areIdentical("7", StdPrompts.MonthStatement("jul"));
				}
				public Valid_FullMonthAsaug()
				{
					this.areIdentical("8", StdPrompts.MonthStatement("aug"));
				}
				public Valid_FullMonthAssep()
				{
					this.areIdentical("9", StdPrompts.MonthStatement("sep"));
				}
				public Valid_FullMonthAsoct()
				{
					this.areIdentical("10", StdPrompts.MonthStatement("oct"));
				}
				public Valid_FullMonthAsnov()
				{
					this.areIdentical("11", StdPrompts.MonthStatement("nov"));
				}
				public Valid_FullMonthAsdec()
				{
					this.areIdentical("12", StdPrompts.MonthStatement("dec"));
				}
				public Invalid_FullMonthAsJANU()
				{
					this.throws(()=>StdPrompts.MonthStatement("JANU"));
				}
				public Invalid_FullMonthAsJANwithLeadSpace()
				{
					this.throws(()=>StdPrompts.MonthStatement(" JAN"));
				}
				public Invalid_FullMonthAsJANwithTrailSpace()
				{
					this.throws(()=>StdPrompts.MonthStatement("JAN "));
				}
				public Invalid_FullMonthAsJANUARYY()
				{
					this.throws(()=>StdPrompts.MonthStatement("JANUARYY"));
				}

			}
		}
	}
}


