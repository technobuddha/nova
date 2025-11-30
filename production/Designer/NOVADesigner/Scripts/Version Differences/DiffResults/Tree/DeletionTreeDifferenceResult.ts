/// <reference path="../BaseTreeDifferenceResult.ts" />
namespace VersionDifferences
{

	/**
	 * Mimics the JSON output for DeletionTreeDifferenceResult.
	 */
	export class DeletionTreeDifferenceResult extends BaseTreeDifferenceResult
	{

	}
	DiffResultsFactory.define('TreeNode.Deletion', DeletionTreeDifferenceResult);
}