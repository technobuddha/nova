namespace Widget.MarkedVariablePrompt
{
	export interface Options extends Widget.MarkedPromptBindable.Options
	{
	}

	export interface Widget extends Widget.MarkedPromptBindable.Widget
	{
		options:					Options;

		setValue:					(prompt: Prompts.MarkedVariablePrompt) => JQueryPromise<void>;
		getValue:					() => Prompts.MarkedVariablePrompt;
	}

	$.widget
	(	'eliza.markedVariablePrompt',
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
				.attr('type',	'markedVariablePrompt')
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
					if(prompt instanceof Prompts.MarkedVariablePrompt)
					{
						widget._setBindable(prompt);
						element.data('variables', prompt.Variables);

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of MarkedVariablePrompt');
				}).promise();
			},
			//#endregion
			//#region override(markedPromptBindable) getValue
			getValue:								function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let prompt			= new Prompts.MarkedVariablePrompt();

				widget._getBindable(prompt);
				prompt.Variables	= element.data('variables');

				return prompt;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	markedVariablePrompt(options?: Widget.MarkedVariablePrompt.Options, element?: JQuery): Widget.MarkedVariablePrompt.Widget;
}

interface JQuery
{
	markedVariablePrompt(...args: any[]):		any;
}


