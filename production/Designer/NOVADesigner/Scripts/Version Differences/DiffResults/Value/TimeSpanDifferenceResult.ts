/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for TimeSpanDifferenceResult.
	 */
	export class TimeSpanDifferenceResult extends BaseValueHoldingDifferenceResult<string>
	{
		protected cleanupValue(source: any): string
		{
			if (_.isNil(source))
				return null;
			if (typeof source === 'string')
			{
				return <string> source;
			}
			throw new Declarations.ArgumentError('Cannot use the value as a TimeSpan.');
		}
	}
	DiffResultsFactory.define('Value.TimeSpan', TimeSpanDifferenceResult);
}