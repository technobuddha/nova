namespace Widget.IntegerDiffField
{
/**
	A Field displays a number type in an integer format.
*/
	
	declare type ModelDiffResult = VersionDifferences.IntegerDifferenceResult;

	export interface Options extends Widget.ValueHoldingDiffField.Options
	{
	}

	export interface Widget extends Widget.ValueHoldingDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.integerDiffField',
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

				element.addClass('integer');
			},
			//#endregion

			//#region _formatAndDisplayValue
			/**
			Converts the value into content and attaches it to the element.
			Formatting depends on the data type.
			*/
			_formatAndDisplayValue: function(element: JQuery, value: number)
			{
				let widget	= <Widget>this;
				let cleanedInteger = _.toInteger(value);
				element.text(cleanedInteger.toLocaleString('en-US', 
					{
						style: 'decimal',
						useGrouping: false,
						maximumFractionDigits: 0
					}));
			}
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	integerDiffField: JQueryUI.Widget;
}

interface JQuery
{
	integerDiffField(...args: any[]):		any;
}


UI.WidgetFactory.defineWithModel($.eliza.integerDiffField, null, VersionDifferences.IntegerDifferenceResult);
