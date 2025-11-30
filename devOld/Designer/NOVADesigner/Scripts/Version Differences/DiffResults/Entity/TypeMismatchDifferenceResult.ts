/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for TypeMismatch.
	 */
	export class TypeMismatchDifferenceResult extends BaseValueHoldingDifferenceResult<any>
	{
		/**
		The type name (not full path) for the original entity.
		*/
		public OriginalType: string;

		/**
		The type name (not full path) for the revision entity.
		*/
		public RevisionType: string;

		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.OriginalType = source['OriginalType'];
			this.RevisionType = source['RevisionType'];
		}

	}
	DiffResultsFactory.define('DifferentTypes', TypeMismatchDifferenceResult);
}