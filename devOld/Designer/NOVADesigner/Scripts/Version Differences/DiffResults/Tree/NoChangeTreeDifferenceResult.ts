/// <reference path="../BaseTreeDifferenceResult.ts" />
namespace VersionDifferences
{

	/**
	 * Mimics the JSON output for NoChangeTreeDifferenceResult.
	 */
	export class NoChangeTreeDifferenceResult extends BaseTreeDifferenceResult
	{

	}
	DiffResultsFactory.define('TreeNode.NoChange', NoChangeTreeDifferenceResult);
}