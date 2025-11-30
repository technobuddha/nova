namespace Widget.DeletionDiffTree
{
/**
	Presents an DeletionTreeDifferenceResult.

	Impact on columns:
		Tools - shows the property sheet
		OriginalState - style change. 
		Original - Shown
		RevisionState - default. 
		Revision - Shown with style sheet that makes it appear deleted
*/

	declare type ModelDiffResult = VersionDifferences.DeletionTreeDifferenceResult;

	export interface Options extends Widget.DiffTree.Options
	{
	}

	export interface Widget extends Widget.DiffTree.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.deletionDiffTree',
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
			},
			/**
			  Modifies the table cell that handles the Original column.
			*/
			_prepareOriginal: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				(<Widget>this)._super(cell, diffResult);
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
				(<Widget>this)._prepareEmptyDataCell(cell);
				//let content = $('<div>').addClass('content').html('&nbsp;');
				//(<Widget>this)._applyNesting(content);
				//cell.append(content);
			},
			_entityContainerClass: function(): string
			{
				return 'treeDeletion';
			}

		}
	);
}

interface JQueryElizaNamespace
{
	deletionDiffTree: JQueryUI.Widget;
}

interface JQuery
{
	deletionDiffTree(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.deletionDiffTree, 
	Declarations.ThemeName.ScriptDocument, VersionDifferences.DeletionTreeDifferenceResult);
UI.WidgetFactory.defineWithModel($.eliza.deletionDiffTree, 
	Declarations.ThemeName.Definitions, VersionDifferences.DeletionTreeDifferenceResult);
