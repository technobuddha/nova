namespace Widget.MoveFromDiffTree
{
/**
	Presents an MoveFromTreeDifferenceResult.

	Impact on columns:
		Tools - shows the property sheet
		OriginalState - style change. 
		Original - Shown with style sheet.
		RevisionState - style change. 
		Revision - Nothing to show. Style change. Perhaps here's where it indicates the move and offers a click.
	Needs some way to indicate move and perhaps a way to click to jump to the other
*/

	declare type ModelDiffResult = VersionDifferences.MoveFromTreeDifferenceResult;

	export interface Options extends Widget.DiffTree.Options
	{
	}

	export interface Widget extends Widget.DiffTree.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.moveFromDiffTree',
		$.eliza.deletionDiffTree,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
			},
			//#endregion
			_displayValue: function(diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				widget._super(diffResult);
				widget.element.attr('id', `VersDiffMoveFrom_${diffResult.MovementName}`);
			},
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
				// does not include "entityChanged" style
			},
			/**
			  Modifies the table cell that handles the Revision column.
			*/
			_prepareRevision: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				cell.addClass('centerInCell');
				cell.append($('<div>')
					.click(function() {
						let destination = $(`#VersDiffMoveTo_${diffResult.MovementName}`);
						$('.versionDifferences').animate({
							scrollTop: destination.offset().top
						}, 500, ()=>{
							destination.animate({ backgroundColor: "#fbf8b2"}, 500).delay(200).animate({ backgroundColor: '#fcfdfd'}, 500);
						});
					})
					.append($('<span>').addClass('ui-icon ui-icon-carat-2-n-s').html('&nbsp;'))
					.append($('<span>').text('Go to destination')));
			},
			_entityContainerClass: function(): string
			{
				return 'treeMoveFrom';
			}

		}
	);
}

interface JQueryElizaNamespace
{
	moveFromDiffTree: JQueryUI.Widget;
}

interface JQuery
{
	moveFromDiffTree(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.moveFromDiffTree, 
	Declarations.ThemeName.ScriptDocument, VersionDifferences.MoveFromTreeDifferenceResult);
UI.WidgetFactory.defineWithModel($.eliza.moveFromDiffTree, 
	Declarations.ThemeName.Definitions, VersionDifferences.MoveFromTreeDifferenceResult);
