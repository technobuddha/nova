interface JQueryElizaNamespace
{
	fragment: JQueryUI.Widget;
}

interface JQuery
{
	fragment(...args: any[]):		any;
}

namespace Widget.Fragment
{
	export interface Options extends Widget.StateAware.Options
	{
	}

	export interface Widget extends Widget.StateAware.Widget
	{
		options:										Options;

		validate(errorMessage?: string):				void;
		captureText():									string;
		setValue(dynamicPrompt: Fragments.Fragment):	JQueryPromise<any>;
		getValue():										Fragments.Fragment;
		val():											any;
	}

	$.widget
	(	'eliza.fragment',
		$.eliza.stateAware,
		<Widget>
		{
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;

				widget._super();

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('fragment')
				.on('validate nodeInserted',	(event)	=> { event.stopImmediatePropagation(); widget.validate() })
				;
			},
			//#endregion
			//#region validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(errorMessage)
					Errors.set(element, errorMessage);
				else
					Errors.clear(element);
			},
			//#endregion
			//#region captureText
			captureText:				$.noop,
			//#endregion
			//#region setValue
			setValue:					function(fragment)
			{
				throw new Error('fragment widget must be sub-classed');
			},
			//#endregion
			//#region getValue
			getValue:						function()
			{
				throw new Error('fragment widget must be sub-classed');
			},
			//#endregion
			//#region val
			val:					function()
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
