/// <reference path="../Base DifferenceResult classes.ts" />

namespace VersionDifferences
{

	/**
	 * Mimics the JSON output for BaseTreeDifferenceResult.
	 */
	export abstract class BaseTreeDifferenceResult extends BaseDifferenceResult
	{
		constructor()
		{
			super();
			this.EntityDifferenceResult = null;
		}

		/**
		The key to a parent list. If top level, this is null.
		*/
		public ParentKey: string;

		/**
		The difference results associated with this entity.
		*/
		public EntityDifferenceResult: EntityDifferenceResult;

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.ParentKey = source['ParentKey'];
			if (source['EntityDifferenceResult'])
				this.EntityDifferenceResult = <EntityDifferenceResult>factory.convert(source['EntityDifferenceResult']);
		}
		/**
		 * Searches the tree for the first which matching $type value.
		 * @param typeName
		 */
		public findFirstByType(typeName: string): BaseDifferenceResult
		{
			let result = super.findFirstByType(typeName);
			if (!result && this.EntityDifferenceResult)
			{
				result = this.EntityDifferenceResult.findFirstByType(typeName);
			}
			return result;

		}

		/**
		 * Determines if this class's own results have changes.
		 * It should not look in whatever might be a child entity.
		 * Usually it looks at a list of properties for changes.
		 */
		public hasLocalChanges(): boolean
		{
			if (this.EntityDifferenceResult)
				return this.EntityDifferenceResult.hasLocalChanges();
			return false;
		}

		/**
		 * Gets the array of child DifferenceResults if available or null if not.
		 */
		public getChildrenDifferenceResults(): Array<BaseDifferenceResult>
		{
			if (this.EntityDifferenceResult)
				return [this.EntityDifferenceResult];
			return null;
		}


	}
}