/// <reference path="DiffResultsFactory.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for BaseDifferenceResult.
	 */
	export abstract class BaseDifferenceResult
	{
		/**
		Server's name for this object.
		*/
		public $type: string;

		/**
		When true, it has child results with changes.
		Maps to the 'CPC' property from JSON
		*/
		public HasChildrenWithPropertyChanges: boolean;


		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			this.$type = source['$type'];
			this.HasChildrenWithPropertyChanges = source['CPC'];
		}

		/**
		 * Gets the value represented within this class based on the DiffSide.
		 * @param diffSide
		 * @returns the Value found. If no value is supported, it returns undefined.
		 */
		public getValue(diffSide: Declarations.VersionDifferences.DiffSide): any
		{
			return undefined;
		}

		/**
		 * Searches the tree for the first which matching $type value.
		 * @param typeName
		 */
		public findFirstByType(typeName: string): BaseDifferenceResult
		{
			if (this.$type === typeName)
				return this;
			return null;
		}

		/**
		 * Determines if this class's own results have changes.
		 * It should not look in whatever might be a child entity.
		 * Usually it looks at a list of properties for changes.
		 */
		public hasLocalChanges(): boolean
		{
			return false;
		}

		/**
		 * Gets the array of child DifferenceResults if available or null if not.
		 */
		public getChildrenDifferenceResults(): Array<BaseDifferenceResult>
		{
			return null;
		}
	}

	export enum DifferenceType
	{
		Unchanged = 0,
		Changed = 1,
		// Use when original is null and revision has a value.
		Added = 2,
		// Use when revision is null and original has a value.
		Removed = 3,
		// Use when both original and revision have null values.
		Null = 4
	}
	/**
	 * Mimics the JSON output for BaseDifferenceTypeDifferenceResult.
	 */
	export abstract class BaseDifferenceTypeDifferenceResult extends BaseDifferenceResult
	{
		/**
		Determines the results.
		*/
		public DifferenceType: DifferenceType;

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.DifferenceType = source['DifferenceType'];
		}

		/**
		 * Determines if this class's own results have changes.
		 * It should not look in whatever might be a child entity.
		 * Usually it looks at a list of properties for changes.
		 */
		public hasLocalChanges(): boolean
		{
			return this.DifferenceType === VersionDifferences.DifferenceType.Changed;
		}

	}


	/**
	 * Mimics the JSON output for BaseValueHoldingDifferenceResult.
	 */
	export abstract class BaseValueHoldingDifferenceResult<T> extends BaseDifferenceTypeDifferenceResult
	{
		/**
		 The original value.
		*/
		public Original: T;

		/**
		 The revision value.
		*/
		public Revision: T;

		/**
		 This is identical to Original. It targets Json output
		 when the DifferenceType = Unchanged.
		*/
		public Value: T;	

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.Original = this.cleanupValue(source['Original']);
			this.Revision = this.cleanupValue(source['Revision']);
			this.Value = this.cleanupValue(source['Value']);
		}

		/**
		 * populate uses this to ensure the source value is compatible with the expected type.
		 * @param source
		 */
		protected cleanupValue(source: any): T
		{
			return <T>source;
		}

		/**
		 * Gets the value represented within this class based on the DiffSide.
		 * @param diffSide
		 * @returns DiffSide of NotSpecified and Original both return Original,
		   unless Original is undefined. Then it returns Value.
		   DiffSide of Revision returns Revision.
		 */
		public getValue(diffSide: Declarations.VersionDifferences.DiffSide): any
		{
			let value = null;
			switch (diffSide)
			{
				case Declarations.VersionDifferences.DiffSide.Original:
				case Declarations.VersionDifferences.DiffSide.NotSpecified:
					if (!_.isNil(this.Value) || (this.Original === undefined))
						value = this.Value;
					else
						value = this.Original;
					break;
				case Declarations.VersionDifferences.DiffSide.Revision:
					if (!_.isNil(this.Value) || (this.Revision === undefined))
						value = this.Value;
					else
						value = this.Revision;
					break;

			}
			return value;
		}

	}

}