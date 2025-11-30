/// <reference path="../DeletionTreeDifferenceResult.ts" />
namespace VersionDifferences
{

	/**
	 * Mimics the JSON output for MoveFromTreeDifferenceResult.
	 */
	export class MoveFromTreeDifferenceResult extends DeletionTreeDifferenceResult
	{
		/**
		A string shown to the user that is used to find both origin
		and destination of a movement. Each movement gets a unique name,
		such as a single letter, in both of these objects. 
		*/
		public MovementName: string;

		/**
		 * Applies values of the same name to this instance.
		 * @param source
		 */
		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			this.MovementName = source['MovementName'];
		}

	}
	DiffResultsFactory.define('TreeNode.MoveFrom', MoveFromTreeDifferenceResult);
}