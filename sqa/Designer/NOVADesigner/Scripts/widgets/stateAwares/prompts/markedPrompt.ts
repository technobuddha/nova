namespace Widget.MarkedPrompt
{
	import Value	= Prompts.MarkedPrompt;

	export interface Options extends Widget.Prompt.Options
	{
	}

	export interface Widget extends Widget.Prompt.Widget
	{
		options:														Options;

		setValue(value: Value):											JQueryPromise<void>;
		getValue():														Value;
	}

	$.widget
	(	'eliza.markedPrompt',
		$.eliza.prompt,
		<Widget>
		{
			//#region _create
			_create:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('markedPrompt')
				.attr('contenteditable',	'false')
				.on('mousedown',	(event) => { event.stopPropagation(); event.preventDefault(); element.parent().focus(); })
				;
			},
			//#endregion
			//#region override(prompt) setValue
			setValue:									function(prompt)
			{
				throw new Error('markedPrompt is an abstract widget');
			},
			//#endregion
			//#region override(prompt) getValue
			getValue:									function()
			{
				throw new Error('markedPrompt is an abstract widget');
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	markedPrompt(options?: Widget.MarkedPrompt.Options, element?: JQuery): Widget.MarkedPrompt.Widget;
}

interface JQuery
{
	markedPrompt(...args: any[]):		any;
}


