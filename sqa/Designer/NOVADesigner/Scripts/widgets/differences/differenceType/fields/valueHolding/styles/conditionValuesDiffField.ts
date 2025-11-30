namespace Widget.ConditionValuesDiffField
{
/**
	Mimics the conditionValues widget in read only mode.
	A Field displays a string, represented in the ListOfDifferenceResults.
*/

	declare type ModelDiffResult = VersionDifferences.ListOfDifferenceResults;

	export interface Options extends Widget.ListOfStringsDiffField.Options
	{
		/**
		Sometimes the value is an integer mapped to a string.
		When this is setup, it attempts to use the map for any value that is really
		a string. Anything else is returned as is.
		*/
		EnumValues?: Factories.EnumTypeMap;

	}

	export interface Widget extends Widget.ListOfStringsDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.conditionValuesDiffField',
		$.eliza.listOfStringsDiffField,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					EnumValues: null,
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;

				options.Style = Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph;
				options.Separator = ' OR ';
				options.LastSeparator = ' OR ';
				options.SeparatorClass = 'separator';
				options.ValueClass = 'combobox';

				widget._super();
				element.addClass('conditionValues');
			},
			//#endregion

			_formatSingleValue:	function(value:string): string
			{

				let widget	= <Widget>this;
				let options	= widget.options;

				if (options.EnumValues && /^\d+/.test(value))
				{
					let asNumber = parseInt(value, 10);
					if (options.EnumValues[asNumber] !== undefined)
						return options.EnumValues[asNumber];
				}
				return value;
			}

		}
	);

}

interface JQueryElizaNamespace
{
	conditionValuesDiffField: JQueryUI.Widget;
}

interface JQuery
{
	conditionValuesDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.conditionValuesDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.ConditionValues ));

