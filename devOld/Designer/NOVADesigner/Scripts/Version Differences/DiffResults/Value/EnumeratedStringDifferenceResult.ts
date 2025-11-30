/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for EnumeratedStringDifferenceResult.
	 */
	export class EnumeratedStringDifferenceResult extends BaseValueHoldingDifferenceResult<string>
	{
	}
	DiffResultsFactory.define('Value.Enumerated.String', EnumeratedStringDifferenceResult);
}