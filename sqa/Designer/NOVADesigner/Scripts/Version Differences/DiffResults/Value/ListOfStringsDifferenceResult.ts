/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for ListOfTDifferenceResult<string>.
	 */
	export class ListOfStringsDifferenceResult extends BaseValueHoldingDifferenceResult<Array<string>>
	{
	}
	DiffResultsFactory.define('Value.ListOf(String)', ListOfStringsDifferenceResult);
}