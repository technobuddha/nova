namespace Widget.IndicatorDiffField
{
/**
	Mimics the indicator widget in read only mode.
	A Field displays a boolean using a style sheet, represented in the BooleanDifferenceResult.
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
	(	'eliza.indicatorDiffField',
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

				options.TrueClass = 'on';
				options.FalseClass = 'off';

				widget._super();
				element.addClass('indicator');
			},
			//#endregion
			//#region _formatAndDisplayValue
			_formatAndDisplayValue: function(element: JQuery, value: boolean)
			{
				// ignores the element passed in and uses the one on widget...
				let widget	= <Widget>this;
				widget._super(widget.element, value);
			},
			_displayDifferenceType: function(diffResult: ModelDiffResult, value: any)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;
				widget._formatAndDisplayValue(element, value);
				if (diffResult.DifferenceType != VersionDifferences.DifferenceType.Unchanged)
					widget._addDifferenceTypeClass(element, diffResult.DifferenceType);
			},

		}
	);

}

interface JQueryElizaNamespace
{
	indicatorDiffField: JQueryUI.Widget;
}

interface JQuery
{
	indicatorDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.indicatorDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Indicator, VersionDifferences.BooleanDifferenceResult ));

