/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for NullEntitiesDifferenceResult.
	 */
	export class NullEntitiesDifferenceResult extends BaseValueHoldingDifferenceResult<any>
	{
	}
	DiffResultsFactory.define('Null', NullEntitiesDifferenceResult);
}