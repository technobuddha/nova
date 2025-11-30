/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for DoubleDifferenceResult.
	 */
	export class DoubleDifferenceResult extends BaseValueHoldingDifferenceResult<number>
	{
	}
	DiffResultsFactory.define('Value.Double', DoubleDifferenceResult);
}