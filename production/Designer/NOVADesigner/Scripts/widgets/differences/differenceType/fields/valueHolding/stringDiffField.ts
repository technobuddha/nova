namespace Widget.StringDiffField
{
/**
	A Field displays a string and is associated with EnumeratedStringDifferenceResult.
*/
	
	declare type ModelDiffResult = VersionDifferences.EnumeratedStringDifferenceResult;

	export interface Options extends Widget.ValueHoldingDiffField.Options
	{
	}

	export interface Widget extends Widget.ValueHoldingDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.stringDiffField',
		$.eliza.valueHoldingDiffField,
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

				element.addClass('string').html('&nbsp;');
			},
			//#endregion

			//#region _formatAndDisplayValue
			_formatAndDisplayValue: function(element: JQuery, value: string)
			{
				let widget	= <Widget>this;
				widget.attachText(element, value);
			}
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	stringDiffField: JQueryUI.Widget;
}

interface JQuery
{
	stringDiffField(...args: any[]):		any;
}


UI.WidgetFactory.defineWithModel($.eliza.stringDiffField, null, VersionDifferences.EnumeratedStringDifferenceResult);
UI.WidgetFactory.defineWithModel($.eliza.stringDiffField, null, VersionDifferences.DefinitionNameDifferenceResult);
UI.WidgetFactory.defineWithModel($.eliza.stringDiffField, null, VersionDifferences.TimeSpanDifferenceResult);
