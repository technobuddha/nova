/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for DateTimeDifferenceResult.
	 */
	export class DateTimeDifferenceResult extends BaseValueHoldingDifferenceResult<Date>
	{
		protected cleanupValue(source: any): Date
		{
			if (_.isNil(source))
				return null;
			if (source instanceof Date)
				return <Date>source;
			if (typeof source === 'string')
			{
				let text = <string>source;
				if (text.indexOf('/Date') === 0)
					return $.jsonToDate(text);
				let result = new Date(JSON.parse(text));	// throws exception if invalid format is passed to Date constructor
				if (result instanceof Date)
					return <Date>result;
			}
			throw new Declarations.ArgumentError('Cannot convert to Date object.');
		}
	}
	DiffResultsFactory.define('Value.DateTime', DateTimeDifferenceResult);
}