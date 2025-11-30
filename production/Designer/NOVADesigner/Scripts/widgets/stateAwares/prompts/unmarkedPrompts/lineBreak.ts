namespace Widget.LineBreak
{
	export interface Options extends Widget.UnmarkedPrompt.Options
	{
	}

	export interface Widget extends Widget.UnmarkedPrompt.Widget
	{
		options:								Options;

		setValue(value: Prompts.LineBreak):		JQueryPromise<void>;
		getValue():								Prompts.LineBreak;
	}

	$.widget
	(	'eliza.lineBreak',
		$.eliza.unmarkedPrompt,
		<Widget>
		{
			//#region _create
			_create:									function()
			{
				let widget	= this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element
				.attr('type',				'lineBreak')
				.attr('spellcheck',			'false')
				.attr('contenteditable',	'false')
				.on('mousedown',	(event) => { event.stopPropagation(); event.preventDefault(); })
				.text('‖')
				;
			},
			//#endregion
			//#endregion
			//#region override(prompt) captureText
			captureText:						function()
			{
				return '¶';
			},
			//#endregion
			//#region override(prompt) setValue
			setValue:									function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<any>(function(defer)
				{
					if(prompt instanceof Prompts.LineBreak)
					{
						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of LineBreak');

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(prompt) getValue
			getValue:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return new Prompts.LineBreak();
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	lineBreak(options?: Widget.LineBreak.Options, element?: JQuery): Widget.LineBreak.Widget;
}

interface JQuery
{
	lineBreak(...args: any[]):		any;
}

