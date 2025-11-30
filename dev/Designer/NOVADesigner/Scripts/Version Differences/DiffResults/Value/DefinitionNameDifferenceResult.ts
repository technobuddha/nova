/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	/**
	 * Mimics the JSON output for TypeCustomizableDifferenceResult for DefinitionName.
	 */
	export class DefinitionNameDifferenceResult extends BaseValueHoldingDifferenceResult<string>
	{
	}
	DiffResultsFactory.define('Value.Definition.Name', DefinitionNameDifferenceResult);
}