namespace Widget.MarkedLineBreak
{
	import Value	= Prompts.MarkedLineBreak;

	export interface Options extends Widget.MarkedPrompt.Options
	{
	}

	export interface Widget extends Widget.MarkedPrompt.Widget
	{
		options:					Options;

		setValue(prompt: Value):	JQueryPromise<void>;
		getValue():					Value;
	}

	$.widget
	(	'eliza.markedLineBreak',
		$.eliza.markedPrompt,
		<Widget>
		{
			//#region _create
			_create:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.attr('type',	'markedLineBreak')
				.text('‖')
				;
			},
			//#endregion
			//#region override(prompt) captureText
			captureText:						function()
			{
				return '¶';
			},
			//#endregion
			//#region override(markedPrompt) setValue
			setValue:									function(prompt)
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					if(prompt instanceof Prompts.MarkedLineBreak)
					{
						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of MarkedLineBreak');
				}).promise();
			},
			//#endregion
			//#region override(markedPrompt) getValue
			getValue:									function()
			{
				let widget	= <Widget>this;
				let prompt	= new Prompts.MarkedLineBreak();

				return prompt;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	markedLineBreak(options?: Widget.MarkedLineBreak.Options, element?: JQuery): Widget.MarkedLineBreak.Widget;
}

interface JQuery
{
	markedLineBreak(...args: any[]):		any;
}

