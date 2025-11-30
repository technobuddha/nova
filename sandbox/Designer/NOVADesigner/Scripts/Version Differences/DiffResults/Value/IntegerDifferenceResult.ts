/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for IntegerDifferenceResult.
	 */
	export class IntegerDifferenceResult extends BaseValueHoldingDifferenceResult<number>
	{
	}
	DiffResultsFactory.define('Value.Integer', IntegerDifferenceResult);
}