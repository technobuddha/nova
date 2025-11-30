interface JQueryElizaNamespace
{
	indicator: JQueryUI.Widget;
}

interface JQuery
{
	indicator(...args: any[]):		any;
}

namespace Widget.Indicator
{
	export interface Options
	{
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		setValue:							(value: boolean) => JQueryPromise<void>;
		getValue:							() => boolean;
		val:								() => any;
	}

	$.widget
	(	'eliza.indicator',
		<Widget>
		{
			//#region _create
			_create:		function()
			{
				let widget	= this;
				let element	= widget.element;

				widget._super();

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('indicator')
				.addClass('off')
			},
			//#endregion
			//#region setValue
			setValue:					function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.toggleClass('off', !value).toggleClass('on', value);
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.hasClass('on');
			},
			//#endregion
			//#region val
			val:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(arguments.length > 0)
				{
					widget.setValue(arguments[0]);
					return element;
				}
				else
				{
					return widget.getValue();
				}
			},
			//#endregion
		}
	);
}
