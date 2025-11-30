namespace Widget.LimitedBooleanDiffField
{
/**
	A Field displays a boolean value by attaching a style sheet to the containing element.
	While BooleanDiffField expects the containing element to be its own, where it can
	add DifferenceType classes as well as its own classes, this assumes the containing element
	can only get the necessary class to change between true and false appearances.
	In particular, Note component's Internal Note and To Do use this to tag the Entity containing
	element with the style.

*/
	
	declare type ModelDiffResult = VersionDifferences.BooleanDifferenceResult;


	export interface Options extends Widget.BooleanDiffField.Options
	{
	}

	export interface Widget extends Widget.BooleanDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.limitedBooleanDiffField',
		$.eliza.booleanDiffField,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{

			},
			//#endregion
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();
				options.InnerContent = null;
				element.removeClass('boolean').removeClass('field').removeClass('property').removeClass('ValueHolding');
			},
			//#endregion
			_displayDifferenceType: function(diffResult: ModelDiffResult, value: any)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;
				widget._formatAndDisplayValue(element, value);
				if (diffResult.DifferenceType != VersionDifferences.DifferenceType.Unchanged)
					widget._addDifferenceTypeClass(element.find('.content'), diffResult.DifferenceType);
			},
			_resetEmptiesContent: function(): boolean
			{
				return false;
			},

		}
	);

}

interface JQueryElizaNamespace
{
	limitedBooleanDiffField: JQueryUI.Widget;
}

interface JQuery
{
	limitedBooleanDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.limitedBooleanDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.LimitedBoolean, VersionDifferences.BooleanDifferenceResult ));
