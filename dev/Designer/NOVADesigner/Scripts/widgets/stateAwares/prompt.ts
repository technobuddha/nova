namespace Widget.Prompt
{
	export interface Options extends Widget.StateAware.Options
	{
	}

	export interface Widget extends Widget.StateAware.Widget
	{
		options:										Options;

		validate(errorMessage?: string):				void;
		setValue(dynamicPrompt: Prompts.Prompt):		JQueryPromise<void>;
		getValue():										Prompts.Prompt;
		captureText():									string;
		val():											any;
	}

	$.widget
	(	'eliza.prompt',
		$.eliza.stateAware,
		<Widget>
		{
			//#region _create
			_create:									function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('prompt')
				.on('validate nodeInserted',	(event)	=> { event.stopImmediatePropagation(); widget.validate() })
				;
			},
			//#endregion
			//#region validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(errorMessage)
					Errors.set(element, errorMessage);
				else
					Errors.clear(element);
			},
			//#endregion
			//#region setValue
			setValue:									function(prompt)
			{
				throw new Error('setValue does not apply to an abstract widget');
			},
			//#endregion
			//#region getValue
			getValue:									function()
			{
				throw new Error('getValue does not apply to an abstract widget');
			},
			//#endregion
			//#region captureText
			captureText:							$.noop,
			//#endregion
			//#region val
			val:										function()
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

interface JQueryElizaNamespace
{
	prompt(options?: Widget.Prompt.Options, element?: JQuery): Widget.Prompt.Widget;
}

interface JQuery
{
	prompt(...args: any[]):		any;
}


