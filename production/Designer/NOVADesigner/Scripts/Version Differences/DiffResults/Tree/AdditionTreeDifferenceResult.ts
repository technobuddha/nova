/// <reference path="../BaseTreeDifferenceResult.ts" />
namespace VersionDifferences
{

	/**
	 * Mimics the JSON output for AdditionTreeDifferenceResult.
	 */
	export class AdditionTreeDifferenceResult extends BaseTreeDifferenceResult
	{

	}
	DiffResultsFactory.define('TreeNode.Addition', AdditionTreeDifferenceResult);
}