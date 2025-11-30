/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />



interface DateConstructor {
    IsDatesDifferenceMatch(leftTicks: number, rightTicks: number, conditionOperator: string, 
			numOfDaysToCompare: number,
			relationOperator: string) : boolean
	CalcDaysDifference(leftTicks: number, rightTicks: number) : number
}



namespace Tests.AppFramework
{

    export namespace IsDatesDifferenceMatch
	{
		export namespace IsOperator
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
                
				public Is1DayBeforeTrue()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}
				public Is1DayBeforeFalse2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}

				public Is1DayBeforeFalse3()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFORE'));
				}

				public Is1DayAfterTrue()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayAfterFalse1()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayAfterFalse2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}

				public Is1DayAfterFalse3()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'AFTER'));
				}
				public Is1DayBeforeOrAfterTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterTrue2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}
				public Is1DayBeforeOrAfterFalse2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALIS', 1, 'BEFOREORAFTER'));
				}

			}
		}
		export namespace IsAtLeast
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
                
				public IsAtLeast1DayBeforeTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}
				public IsAtLeast1DayBeforeTrue2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}
				public IsAtLeast1DayBeforeFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}

				public IsAtLeast1DayBeforeFalse2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFORE'));
				}

				public IsAtLeast1DayAfterTrue1()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}
				public IsAtLeast1DayAfterTrue2()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}
				public IsAtLeast1DayAfterFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}

				public IsAtLeast1DayAfterFalse2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'AFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterTrue2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterTrue3()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterTrue4()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}
				public IsAtLeast1DayBeforeOrAfterFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISATLEAST', 1, 'BEFOREORAFTER'));
				}

			}
		}
		export namespace IsWithin
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
				public IsWithin1DayBeforeTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}
				public IsWithin1DayBeforeTrue2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}

				public IsWithin1DayBeforeFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}
				public IsWithin1DayBeforeFalse2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFORE'));
				}

				public IsWithin1DayAfterTrue1()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}
				public IsWithin1DayAfterTrue2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}
				public IsWithin1DayAfterFalse1()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}

				public IsWithin1DayAfterFalse2()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'AFTER'));
				}
				public IsWithin1DayBeforeOrAfterTrue1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 2).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}
				public IsWithin1DayBeforeOrAfterTrue2()
				{
					let left = new Date(2000, 0, 2).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}
				public IsWithin1DayBeforeOrAfterTrue3()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isTrue(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}

				public IsWithin1DayBeforeOrAfterFalse1()
				{
					let left = new Date(2000, 0, 1).valueOf();
					let right = new Date(2000, 0, 3).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
				}
				public IsWithin1DayBeforeOrAfterFalse2()
				{
					let left = new Date(2000, 0, 3).valueOf();
					let right = new Date(2000, 0, 1).valueOf();
                    this.isFalse(Date.IsDatesDifferenceMatch(left, right, 'DATEINTERVALISWITHIN', 1, 'BEFOREORAFTER'));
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
					js.AppendFormat("Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue({0}, '{2}')," +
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
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALIS', 10, 'BEFORE'));
				}

				public Date01112000Is10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALIS', 10, 'AFTER'));
				}

				public Date01012000Is10BeforeDate01022000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/02/2000', 'DATE'), 'DATEINTERVALIS', 10, 'BEFORE'));
				}
				public Date01112000Is10BeforeDate01012000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALIS', 10, 'BEFORE'));
				}
				public Date01012000Is10AfterDate01112000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALIS', 10, 'AFTER'));
				}
				public Date01012000IsAtLeast10BeforeDate01112000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFORE'));
				}
				public Date01012000IsAtLeast10BeforeDate01122000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFORE'));
				}
				public Date01012000IsAtLeast10BeforeDate01102000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/10/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFORE'));
				}

				public Date01112000IsAtLeast10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'AFTER'));
				}
				public Date01122000IsAtLeast10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'AFTER'));
				}
				public Date01102000IsAtLeast10AfterDate01012000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/10/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'AFTER'));
				}
				public Date01012000IsAtLeast10BeforeOrAfterDate01122000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFOREORAFTER'));
				}
				public Date01122000IsAtLeast10BeforeOrAfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISATLEAST', 10, 'BEFOREORAFTER'));
				}


				public Date01012000IsWithin10BeforeDate01112000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/11/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFORE'));
				}
				public Date01012000IsWithin10BeforeDate01102000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/10/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFORE'));
				}
				public Date01012000IsWithin10BeforeDate01122000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFORE'));
				}

				public Date01112000IsWithin10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/11/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'AFTER'));
				}
				public Date01122000IsWithin10AfterDate01012000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'AFTER'));
				}
				public Date01102000IsWithin10AfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/10/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'AFTER'));
				}

				public Date01012000IsWithin10BeforeOrAfterDate01102000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/10/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}
				public Date01102000IsWithin10BeforeOrAfterDate01012000_True()
				{
					this.isTrue(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/10/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}
				public Date01012000IsWithin10BeforeOrAfterDate01122000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/01/2000', 'DATE'),
						Date.ResolveDateStringValue('01/12/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}
				public Date01122000IsWithin10BeforeOrAfterDate01012000_False()
				{
					this.isFalse(Date.IsDatesDifferenceMatch(Date.ResolveDateStringValue('01/12/2000', 'DATE'),
						Date.ResolveDateStringValue('01/01/2000', 'DATE'), 'DATEINTERVALISWITHIN', 10, 'BEFOREORAFTER'));
				}

			}
		}
	}
}


