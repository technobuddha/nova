/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />

/* Using this file:
1. Create a new folder within \UnitTests\Tests that defines the area of concern.
2. Copy AreaOfConcernTests.ts, Runner.html, and Runner.ts into that folder.
3. Rename AreaOfConcernTests.ts to reflect the name of your area of concern. Always end in 'Tests.ts'.
4. In the file, replace all instances of "AreaOfConcern" with your area of concern.
5. Rename "TestGroupTester" to the name of a specific set of tests within this area of concern.
6. Visit all 3 files to ensure all have renamed AreaOfConcern and TestGroupTester.
*/


namespace Tests.AreaOfConcern
{
    export namespace TestGroupTester
	{

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			/* Create test using functions. The 'this' keyword contains the unit test engine functions.
			*/
			public TestMethodName()
			{
			}
		}
	}
}