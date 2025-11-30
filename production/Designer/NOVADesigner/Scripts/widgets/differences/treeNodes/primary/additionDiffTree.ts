namespace Widget.AdditionDiffTree
{
/**
	Presents an AdditionTreeDifferenceResult.

	Impact on columns:
		Tools - shows the property sheet
		OriginalState - default. 
		Original - Nothing to show. Style change.
		RevisionState - style change. 
		Revision - Shown
*/

	declare type ModelDiffResult = VersionDifferences.AdditionTreeDifferenceResult;

	export interface Options extends Widget.DiffTree.Options
	{
	}

	export interface Widget extends Widget.DiffTree.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.additionDiffTree',
		$.eliza.diffTree,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
			},
			//#endregion

			/**
			  Modifies the table cell that handles the Tools column.
			*/
			_prepareLeftColumn: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				(<Widget>this)._super(cell, diffResult);
			},
			/**
			  Modifies the table cell that handles the OriginalState column.
			*/
			_prepareOriginalState: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				// does not include "entityChanged" style
			},
			/**
			  Modifies the table cell that handles the Original column.
			*/
			_prepareOriginal: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				(<Widget>this)._prepareEmptyDataCell(cell);
				//let content = $('<div>').addClass('content').html('&nbsp;');
				//(<Widget>this)._applyNesting(content);
				//cell.append(content);
			},
			/**
			  Modifies the table cell that handles the RevisionState column.
			*/
			_prepareRevisionState: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				// does not include "entityChanged" style
			},
			/**
			  Modifies the table cell that handles the Revision column.
			*/
			_prepareRevision: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				(<Widget>this)._super(cell, diffResult);
			},
			_entityContainerClass: function(): string
			{
				return 'treeAddition';
			}

		}
	);
}

interface JQueryElizaNamespace
{
	additionDiffTree: JQueryUI.Widget;
}

interface JQuery
{
	additionDiffTree(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.additionDiffTree, 
	Declarations.ThemeName.ScriptDocument, VersionDifferences.AdditionTreeDifferenceResult);
UI.WidgetFactory.defineWithModel($.eliza.additionDiffTree, 
	Declarations.ThemeName.Definitions, VersionDifferences.AdditionTreeDifferenceResult);
