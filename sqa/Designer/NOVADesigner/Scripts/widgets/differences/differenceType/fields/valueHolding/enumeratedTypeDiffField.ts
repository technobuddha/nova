namespace Widget.EnumeratedTypeDiffField
{
/**
	A Field displays a number type with a string, based on a map in the
	option "EnumValues". If the value is not available, the number is shown as is.
*/
	
	declare type ModelDiffResult = VersionDifferences.EnumeratedTypeDifferenceResult;

	export interface Options extends Widget.ValueHoldingDiffField.Options
	{
		/**
		Provides text representations for each enumerated value.
		This dictionary's keys must be integers that match to the numeric value.
		It can contain gaps in the array.
		The values are strings with HTML, allowing for images and style sheets applied to individual items.
		If missing, the EnumTypeName or EnumeratedTypeDifferenceResult.EnumTypeName must be assigned
		so this value can be retrieved from the EnumTypeMapsFactory.
		*/
		EnumValues: Factories.EnumTypeMap;

		/**
		When supplied, this is the name used to lookup the EnumValues from EnumTypeMapsFactory.
		It supercedes EnumeratedTypeDifferenceREsult.EnumTypeName.
		*/
		EnumTypeName: string;

		/**
		Used when looking up EnumValues from the EnumTypeMapsFactory to specific
		the themes to search.
		*/
		ThemeNames: Array<string>;

		/**
		The factory to retrieve EnumValues. Uses the default if not supplied
		*/
		EnumTypeMapsFactory: Factories.EnumTypeMapsFactory;
	}

	export interface Widget extends Widget.ValueHoldingDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.enumeratedTypeDiffField',
		$.eliza.valueHoldingDiffField,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				EnumValues: null,
				EnumTypeName: null,
				ThemeNames: [ Declarations.ThemeName.FriendlyNames, Declarations.ThemeName.Default],
				EnumTypeMapsFactory: Factories.EnumTypeMapsFactory.Default
			},
			//#endregion
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('enumeratedType');
				if (!options.EnumValues && options.EnumTypeName)
				{
					options.EnumValues = options.EnumTypeMapsFactory.getMap(options.ThemeNames, options.EnumTypeName);
				}

			},
			//#endregion

			setValue: function(value: ModelDiffResult)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				if (!options.EnumValues)
				{
					options.EnumValues = options.EnumTypeMapsFactory.getMap(options.ThemeNames, _.defaultTo(options.EnumTypeName, value.EnumeratedTypeName));
				}
				widget._super(value);
			},


			//#region _formatAndDisplayValue
			_formatAndDisplayValue: function(element: JQuery, value: number)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let enumValues = options.EnumValues;
				if (enumValues && enumValues[value] !== undefined)
				{
					element.html(enumValues[value].trim() || '&nbsp;');
				}
				else
					element.text(value.toLocaleString('en-us', 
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
	enumeratedTypeDiffField: JQueryUI.Widget;
}

interface JQuery
{
	enumeratedTypeDiffField(...args: any[]):		any;
}


UI.WidgetFactory.defineWithModel($.eliza.enumeratedTypeDiffField, null, VersionDifferences.EnumeratedTypeDifferenceResult);
