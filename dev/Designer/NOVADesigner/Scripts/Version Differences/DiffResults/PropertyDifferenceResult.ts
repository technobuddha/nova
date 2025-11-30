/// <reference path="../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{

	/**
	 * Mimics the JSON output for PropertyDifferenceResult.
	 */
	export class PropertyDifferenceResult extends BaseDifferenceResult
	{
		constructor()
		{
			super();
			this.Differences = new Array<BaseDifferenceResult>();
		}
		/**
		The property name.
		*/
		public Property: string;

		public Differences: Array<BaseDifferenceResult>;

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.Property = source['Property'];
			let differences = <any[]>source['Differences'];
			if (differences)
				for (let i = 0; i < differences.length; i++)
				{
					this.Differences.push(factory.convert(differences[i]));
				}
		}

		/**
		 * Gets the value represented within this class based on the DiffSide.
		 * @param diffSide
		 * @returns the Value from the first child DiffResult. If there are no Differences, it returns undefined
		 because null is a valid value.
		 */
		public getValue(diffSide: Declarations.VersionDifferences.DiffSide): any
		{
			if (this.Differences && this.Differences.length)
			{
				return this.Differences[0].getValue(diffSide);
			}
			return undefined;
		}

		/**
		 * Returns the first item in Differences
		 */
		public first(): BaseDifferenceResult
		{
			if (this.Differences && this.Differences.length)
				return this.Differences[0];
			return null;
		}

		/**
		 * Searches the tree for the first which matching $type value.
		 * @param typeName
		 */
		public findFirstByType(typeName: string): BaseDifferenceResult
		{
			let result = super.findFirstByType(typeName);
			if (!result && this.Differences)
			{
				for (let i = 0; i < this.Differences.length; i++)
				{
					result = this.Differences[i].findFirstByType(typeName);
					if (result)
						break;
				}
			}
			return result;

		}

		/**
		 * Evaluates the list of differences to see if at least one has changes.
		 */
		public hasLocalChanges(): boolean
		{
			for (let i = 0; i < this.Differences.length; i++)
				if (this.Differences[i].hasLocalChanges())
					return true;
			return false;
		}

	}
	DiffResultsFactory.define('Property', PropertyDifferenceResult);
}