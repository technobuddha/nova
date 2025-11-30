/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for BooleanDifferenceResult.
	 */
	export class BooleanDifferenceResult extends BaseValueHoldingDifferenceResult<boolean>
	{
		protected cleanupValue(source: any): boolean
		{
			if (_.isNil(source))
				return null;
			if (typeof source === 'boolean')
				return <boolean>source;
			if (source === 'true')
				return true;
			if (source === 'false')
				return false;
			return !!source;
		}
	}
	DiffResultsFactory.define('Value.Boolean', BooleanDifferenceResult);
}