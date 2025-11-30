namespace Widget.NoChangeDiffTree
{
/**
	Presents an NoChangeTreeDifferenceResult.

	Impact on columns:
		Tools - shows the property sheet
		OriginalState - default. 
		Original - Shown
		RevisionState - default. 
		Revision - Shown
*/

	declare type ModelDiffResult = VersionDifferences.NoChangeTreeDifferenceResult;

	export interface Options extends Widget.DiffTree.Options
	{
	}

	export interface Widget extends Widget.DiffTree.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.noChangeDiffTree',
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
				(<Widget>this)._setEntityChanged(cell, diffResult);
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
				(<Widget>this)._setEntityChanged(cell, diffResult);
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
				return 'treeNoChange';
			}

		}
	);
}

interface JQueryElizaNamespace
{
	noChangeDiffTree: JQueryUI.Widget;
}

interface JQuery
{
	noChangeDiffTree(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.noChangeDiffTree, 
	Declarations.ThemeName.ScriptDocument, VersionDifferences.NoChangeTreeDifferenceResult);
UI.WidgetFactory.defineWithModel($.eliza.noChangeDiffTree, 
	Declarations.ThemeName.Definitions, VersionDifferences.NoChangeTreeDifferenceResult);
