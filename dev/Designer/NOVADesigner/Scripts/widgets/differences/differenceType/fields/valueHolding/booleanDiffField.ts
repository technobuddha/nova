namespace Widget.BooleanDiffField
{
/**
	A Field displays a boolean value.
	The appearance is entirely controlled by style sheets applied to the containing element.
    If there is text to show, use the 'content' style in the class.
	There are two settings, each holds a class name for a boolean value.
	For example:
		.True
		{
			content: 'true'
		}
		.False
		{
			content: 'false'
		}

*/
	
	declare type ModelDiffResult = VersionDifferences.BooleanDifferenceResult;

	export interface Options extends Widget.ValueHoldingDiffField.Options
	{
		/**
		A class that shows the value as true.
		It can be null, but if so, FalseClass must have a class name.
		*/
		TrueClass?: string;
		/**
		A class that shows the value as false.
		It can be null, but if so, TrueClass must have a class name.
		*/
		FalseClass?: string;

/**
		The text that is inside of the containing span tag.
		If null, it attempts to capture the innerHTML when the control is created.
*/
		InnerContent?: string;
	}

	export interface Widget extends Widget.ValueHoldingDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.booleanDiffField',
		$.eliza.valueHoldingDiffField,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					TrueClass: 'true',
					FalseClass: 'false',
					InnerContent: null,
				}, widget.options);

				let options	= widget.options;
				let element	= widget.element;

				if (options.InnerContent === null)
					options.InnerContent = element.html();

				widget._super();

				element.addClass('boolean');
			},
			//#endregion

			//#region _formatAndDisplayValue
			_formatAndDisplayValue: function(element: JQuery, value: boolean)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				value = !!value;	// ensures true boolean
				element.toggleClass(widget.options.TrueClass, value).toggleClass(widget.options.FalseClass, !value);
				if (options.InnerContent)
					element.html(options.InnerContent);
			},
			//#endregion
			_reset: function(): void
			{
				let widget = <Widget>this;
				widget._super();
				widget.element.removeClass(`${widget.options.TrueClass} ${widget.options.FalseClass}`);
			},

		}
	);

}

interface JQueryElizaNamespace
{
	booleanDiffField: JQueryUI.Widget;
}

interface JQuery
{
	booleanDiffField(...args: any[]):		any;
}


UI.WidgetFactory.defineWithModel($.eliza.booleanDiffField, null, VersionDifferences.BooleanDifferenceResult);
