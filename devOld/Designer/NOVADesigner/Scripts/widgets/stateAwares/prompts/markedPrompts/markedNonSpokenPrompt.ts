namespace Widget.MarkedNonSpokenPrompt
{
	import Value = Prompts.MarkedNonSpokenPrompt;

	export interface Options extends Widget.MarkedPrompt.Options
	{
	}

	export interface Widget extends Widget.MarkedPrompt.Widget
	{
		options:					Options;

		setValue(prompt: Value):	JQueryPromise<any>;
		getValue():					Value;
	}

	$.widget
	(	'eliza.markedNonSpokenPrompt',
		$.eliza.markedPrompt,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.attr('type',	'markedNonSpokenPrompt')
				;
			},
			//#endregion
			//#region override(markedPrompt) setValue
			setValue:					function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(prompt instanceof Prompts.MarkedNonSpokenPrompt)
					{
						element.text(UI.normalizeText(prompt.Text));

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of MarkedNonSpokenPrompt');
				}).promise();
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let prompt	= new Prompts.MarkedNonSpokenPrompt();

				prompt.Text	= UI.denormalizeText(element.text());

				return prompt;
			},
			//#endregion
			//#region override(prompt) captureText
			captureText:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return UI.denormalizeText(element.text());
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	markedNonSpokenPrompt(options?: Widget.MarkedNonSpokenPrompt.Options, element?: JQuery): Widget.MarkedNonSpokenPrompt.Widget;
}

interface JQuery
{
	markedNonSpokenPrompt(...args: any[]):		any;
}


