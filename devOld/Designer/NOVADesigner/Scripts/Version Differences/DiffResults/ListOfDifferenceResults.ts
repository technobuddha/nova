/// <reference path="../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{

	/**
	 * No direct association with a server side class.
	 */
	export class ListOfDifferenceResults extends BaseDifferenceResult
	{
		constructor()
		{
			super();
			this.$type = 'ListOfDifferenceResults';
			this.List = new Array<BaseDifferenceResult>();
		}

		public List: Array<BaseDifferenceResult>;

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			let list = <any[]>source['List'];
			if (list)
				for (let i = 0; i < list.length; i++)
				{
					this.List.push(factory.convert(list[i]));
				}
		}

		/**
		 * Searches the tree for the first which matching $type value.
		 * @param typeName
		 */
		public findFirstByType(typeName: string): BaseDifferenceResult
		{
			let result = super.findFirstByType(typeName);
			if (!result && this.List)
			{
				for (let i = 0; i < this.List.length; i++)
				{
					result = this.List[i].findFirstByType(typeName);
					if (result)
						break;
				}
			}
			return result;

		}

		/**
		 * Gets the array of child DifferenceResults if available or null if not.
		 */
		public getChildrenDifferenceResults(): Array<BaseDifferenceResult>
		{
			return this.List;
		}


	}
}