namespace Widget.Separator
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
	(	'eliza.separator',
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
				.attr('type',				'separator')
				.attr('contenteditable',	'false')
				.on('mousedown',	(event) => { event.stopPropagation(); event.preventDefault(); })
				.text(String.zwsp)
				;
			},
			//#endregion
			//#region override(prompt) captureText
			captureText:						function()
			{
				return String.empty;
			},
			//#endregion
			//#region override(prompt) setValue
			setValue:									function(prompt)
			{
				throw new Error('separator widget does not have a value');
			},
			//#endregion
			//#region override(prompt) getValue
			getValue:									function()
			{
				throw new Error('separator widget does not have a value');
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	separator(options?: Widget.LineBreak.Options, element?: JQuery): Widget.LineBreak.Widget;
}

interface JQuery
{
	separator(...args: any[]):		any;
}

