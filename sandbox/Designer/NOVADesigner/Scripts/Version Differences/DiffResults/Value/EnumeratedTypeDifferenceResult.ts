/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for EnumeratedTypeDifferenceResult.
	 */
	export class EnumeratedTypeDifferenceResult extends BaseValueHoldingDifferenceResult<number>
	{
		public EnumeratedTypeName: string;

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.EnumeratedTypeName = source['EnumeratedTypeName'];
		}

	}
	DiffResultsFactory.define('Value.Enumerated.Type', EnumeratedTypeDifferenceResult);
}