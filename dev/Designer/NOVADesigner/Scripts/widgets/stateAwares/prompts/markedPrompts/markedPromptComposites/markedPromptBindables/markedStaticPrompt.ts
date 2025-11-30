namespace Widget.MarkedStaticPrompt
{
	import Value = Prompts.MarkedStaticPrompt;

	export interface Options extends Widget.MarkedPromptBindable.Options
	{
	}

	export interface Widget extends Widget.MarkedPromptBindable.Widget
	{
		options:					Options;

		setValue(prompt: Value):	JQueryPromise<void>;
		getValue():					Value;
	}

	$.widget
	(	'eliza.markedStaticPrompt',
		$.eliza.markedPromptBindable,
		<Widget>
		{
			//#region _create
			_create:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.attr('type',	'markedStaticPrompt')
				;
			},
			//#endregion
			//#region override(markedPromptBindable) setValue
			setValue:									function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(prompt instanceof Prompts.MarkedStaticPrompt)
					{
						widget._setBindable(prompt);

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of MarkedStaticPrompt');
				}).promise();
			},
			//#endregion
			//#region override(markedPromptBindable) getValue
			getValue:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let prompt	= new Prompts.MarkedStaticPrompt();

				widget._getBindable(prompt);
				return prompt;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	markedStaticPrompt(options?: Widget.MarkedStaticPrompt.Options, element?: JQuery): Widget.MarkedStaticPrompt.Widget;
}

interface JQuery
{
	markedStaticPrompt(...args: any[]):		any;
}


