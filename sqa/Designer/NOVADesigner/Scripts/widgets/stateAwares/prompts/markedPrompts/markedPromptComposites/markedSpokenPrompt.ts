interface JQueryElizaNamespace
{
	markedSpokenPrompt: JQueryUI.Widget;
}

interface JQuery
{
	markedSpokenPrompt(...args: any[]):		any;
}

namespace Widget.MarkedSpokenPrompt
{
	export interface Options extends Widget.MarkedPromptComposite.Options
	{
	}

	export interface Widget extends Widget.MarkedPromptComposite.Widget
	{
		options:					Options;

		setValue:					(value: Prompts.MarkedSpokenPrompt) => JQueryPromise<void>;
		getValue:					() => Prompts.MarkedSpokenPrompt;
	}

	$.widget
	(	'eliza.markedSpokenPrompt',
		$.eliza.markedPromptComposite,
		<Widget>
		{
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.attr('type',	'markedSpokenPrompt')
				;
			},
			//#endregion
			//#region override(markedPromptComposite) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;

				widget._super(errorMessage);
			},
			//#endregion

			//#region override(markedPromptComposite) setValue
			setValue:					function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(prompt instanceof Prompts.MarkedSpokenPrompt)
					{
						widget._setComposite(prompt);

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of MarkedSpokenPrompt');
				}).promise();
			},
			//#endregion
			//#region override(markedPromptComposite) getValue
			getValue:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let prompt			= new Prompts.MarkedSpokenPrompt();

				widget._getComposite(prompt);
				return prompt;
			},
			//#endregion
		}
	);
}
