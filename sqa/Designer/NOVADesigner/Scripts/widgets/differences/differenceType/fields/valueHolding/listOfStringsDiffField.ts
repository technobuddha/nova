namespace Widget.ListOfStringsDiffField
{
/**
	A Field displays a list of strings, represented in the ListOfStringsDifferenceResult
	as an array of strings.

	All strings are assumed to be html encoded already, and represented as is.
	Formatting is one of these styles as determined by the style option:
	* HTML ul tag with li tags containing the items. Uses the wrapperElementClass for styling.
	* Paragraph style, where each item is separated by text from the Separator option.
	* The last pair of values is separated by text from LastSeparator.

*/
	
	declare type ModelDiffResult = VersionDifferences.ListOfStringsDifferenceResult;

	export enum ListOfStringsStyle
	{
		List,
		Paragraph
	}

	export interface Options extends Widget.ValueHoldingDiffField.Options
	{
		Style?: ListOfStringsStyle,
		Separator?: string,
		LastSeparator?: string
		/**
		Style sheet to apply to the containing tag.
		*/
		ContainerClass?: string,

		/**
		Style sheet to apply to each value.
		*/
		ValueClass?: string;

		/**
		Style sheet to apply to the Separator and LastSeparator.
		*/
		SeparatorClass?: string;
	}

	export interface Widget extends Widget.ValueHoldingDiffField.Widget
	{
		options: Options;
		_updateElementAsList: (element: JQuery, value: Array<string>) => void;
		_updateElementAsParagraph: (element: JQuery, value: Array<string>) => void;
		_formatSingleValue: (value: string)=> string;
	}

	$.widget
	(	'eliza.listOfStringsDiffField',
		$.eliza.valueHoldingDiffField,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					Style: ListOfStringsStyle.List,
					Separator: '; ',
					LastSeparator: ' and ',
					ContainerClass: null,
					ValueClass: null,
					SeparatorClass: null
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('listOfStrings');
			},
			//#endregion

			//#region _formatAndDisplayValue
			/**
			Converts the value into content and attaches it to the element.
			Formatting depends on the data type.
			*/
			_formatAndDisplayValue: function(element: JQuery, value: Array<string>)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				switch (options.Style)
				{
					case ListOfStringsStyle.List:
						widget._updateElementAsList(element, value);
						break;
					case ListOfStringsStyle.Paragraph:
						widget._updateElementAsParagraph(element, value);
						break;
				}

			},
			//#endregion
			_updateElementAsList: function(element: JQuery, value: Array<string>): void
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let container = $('<ul>').addClass(options.ContainerClass);
				for (let i = 0; i < value.length; i++)
				{
					container.append($('<li>').addClass(options.ValueClass).text(widget._formatSingleValue(value[i])));
				}
				element.append(container);
			},

			_updateElementAsParagraph: function(element: JQuery, value: Array<string>): void
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let container = $('<span>').addClass(options.ContainerClass);
				for (let i = 0; i < value.length; i++)
				{
					let contentWrapper = $('<span>').addClass(options.ValueClass);
					container.append(contentWrapper);
					widget.attachText(contentWrapper, widget._formatSingleValue(value[i]));
					if (i < value.length - 2)
						container.append($('<span>').addClass(options.SeparatorClass).html(options.Separator));
					else if (i === value.length - 2)
						container.append($('<span>').addClass(options.SeparatorClass).html(options.LastSeparator));
				}
				element.append(container);
			},

			_formatSingleValue:	function(value:string): string
			{
				return value;
			}
		}
	);

}

interface JQueryElizaNamespace
{
	listOfStringsDiffField: JQueryUI.Widget;
}

interface JQuery
{
	listOfStringsDiffField(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.listOfStringsDiffField, null, VersionDifferences.ListOfStringsDifferenceResult);

