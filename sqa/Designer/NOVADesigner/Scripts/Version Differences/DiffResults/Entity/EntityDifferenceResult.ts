/// <reference path="../../Base DifferenceResult classes.ts" />
/// <reference path="../../DiffResultsFactory.ts" />

namespace VersionDifferences
{

	/**
	 * Mimics the JSON output for EntityDifferenceResult.
	 */
	export class EntityDifferenceResult extends BaseDifferenceResult
	{
		constructor()
		{
			super();
			this.PropertyDifferenceResults = new Array<BaseDifferenceResult>();
			this.ChildrenDifferenceResults = null;
		}

		/**
		Entity name, used in the Type field output.
		*/
		public EntityName: string;

		/**
		The unique key for the entity, in the form of a string.
		*/
		public Key: string;

		/**
		An optional string that can be displayed to the user to recognize this specific record,
		such as in a list.
		*/
		public FriendlyName: string;


		/**
		The difference results on individual properties of the Entity.
		*/
		public PropertyDifferenceResults: Array<BaseDifferenceResult>;

		/**
		Holds the changes found in child lists of entities
		associated with the entity in this instance.
		*/
		public ChildrenDifferenceResults: Array<BaseTreeDifferenceResult>;

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.EntityName = source['EntityName'];
			this.Key = source['Key'];
			this.FriendlyName = source['FriendlyName'] || null;
			let results = <Array<any>>source['PropertyDifferenceResults'];
			if (results)
				for (let i = 0; i < results.length; i++)
					this.PropertyDifferenceResults.push(factory.convert(results[i]));
			results = <Array<any>>source['ChildrenDifferenceResults'];
			if (results)
			{
				this.ChildrenDifferenceResults = new Array<BaseTreeDifferenceResult>();
				for (let i = 0; i < results.length; i++)
					this.ChildrenDifferenceResults.push(<BaseTreeDifferenceResult>factory.convert(results[i]));
			}
		}

		/**
		 * Gets the value represented within this class based on the DiffSide.
		 * In this case, the EntityDifferenceResult itself is returned as it reflects
		 * the "data" for an entity.
		 * @param diffSide
		 * @returns the Value from the first child DiffResult. If there are no Differences, it returns null;
		 */
		public getValue(diffSide: Declarations.VersionDifferences.DiffSide): any
		{
			return this;
		}

		/**
		 * Searches the tree for the first which matching $type value.
		 * @param typeName
		 */
		public findFirstByType(typeName: string): BaseDifferenceResult
		{
			let result = super.findFirstByType(typeName);
			if (!result && this.PropertyDifferenceResults)
			{
				for (let i = 0; i < this.PropertyDifferenceResults.length; i++)
				{
					result = this.PropertyDifferenceResults[i].findFirstByType(typeName);
					if (result)
						break;
				}
			}
			if (!result && this.ChildrenDifferenceResults)
			{
				for (let i = 0; i < this.ChildrenDifferenceResults.length; i++)
				{
					result = this.ChildrenDifferenceResults[i].findFirstByType(typeName);
					if (result)
						break;
				}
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
			for (let i = 0; i < this.PropertyDifferenceResults.length; i++)
			{
				if (this.PropertyDifferenceResults[i].hasLocalChanges())
					return true;
			}
			return false;
		}

		/**
		 * Gets the array of child DifferenceResults if available or null if not.
		 */
		public getChildrenDifferenceResults(): Array<BaseDifferenceResult>
		{
			return this.ChildrenDifferenceResults;
		}

		/**
		 * Determines if this class's own results have changes.
		 * It should not look in whatever might be a child entity.
		 * Usually it looks at a list of properties for changes.
		 */
		public getProperty(propertyName: string): PropertyDifferenceResult
		{
			for (let i = 0; i < this.PropertyDifferenceResults.length; i++)
			{
				if (this.PropertyDifferenceResults[i] instanceof PropertyDifferenceResult)
				{
					let item = <PropertyDifferenceResult>this.PropertyDifferenceResults[i];
					if (item.Property === propertyName)
						return item;
				}
			}
			return null;
		}

		/**
		 * Gets the side specific value associated with the named property.
		 * @param propertyName
		 * @param diffSide
		 * @returns If not found, it returns undefined because a value of null is a valid value.
		 */
		public getPropertyValue(propertyName: string, diffSide: Declarations.VersionDifferences.DiffSide): any
		{
			let pdr = this.getProperty(propertyName);
			if (pdr)
				return pdr.getValue(diffSide);
			return undefined;
		}

	}

	/**
	 * Matches EntityDifferenceResult to any typename that starts with "Entity."
	 */
	export class EntityDiffResultFactoryHandler extends DiffResultFactoryHandler
	{
		/**
		 * If the type name is supported, it creates the instance.
		 * If not, it returns null.
		 * @param typeName
		 */
		public create(typeName: string): BaseDifferenceResult
		{
			if (typeName.indexOf('Entity.') == 0)
				return new EntityDifferenceResult();
			return null;
		}

	}
	DiffResultsFactory.defineHandler(new EntityDiffResultFactoryHandler());
}