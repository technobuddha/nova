/// <reference path="../../Base DifferenceResult classes.ts" />
namespace VersionDifferences
{
	export class StringPart
	{
		/**
		 The text to describe the action: "add", "del", "nc"
		*/
		public Action: string;

		/**
		 The text associated with this action.
		*/
		public Text: string;

		public populate(source: Object)
		{
			this.Action = source['Action'];
			this.Text = source['Text'];
		}
	}

	/**
	 * Mimics the JSON output for FreeFormStringDifferenceResult.
	 */
	export class FreeFormStringDifferenceResult extends BaseValueHoldingDifferenceResult<string>
	{
		constructor()
		{
			super();
			this.Parts = new Array<StringPart>();
		}

		/**
		A list of all additions, deletions, and no changes
		in the order they are found. Designed to let the UI
		create a visual of the string, showing all additions
		and deletions.
		If the entire text was deleted, there will be one
		part reflect that text as "del".
		If the entire text was added, there will be one
		part reflect that text as "add".
		*/
		public Parts: Array<StringPart>;

		public populate(source: Object, factory: DiffResultsFactory)
		{
			super.populate(source, factory);
			let parts = <Array<any>>source['Parts'];
			if (parts)
				for (let i = 0; i < parts.length; i++)
				{
					let part = new StringPart();
					part.populate(parts[i]);
					this.Parts.push(part);
				}
		}
	}
	DiffResultsFactory.define('Value.String.FreeForm', FreeFormStringDifferenceResult);
}