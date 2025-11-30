namespace Widget.UnmarkedPrompt
{
	export interface Options extends Widget.Prompt.Options
	{
		placeholder?:				string;
		label?:						string;
		title?:						string;
	}

	export interface Widget extends Widget.Prompt.Widget
	{
		options:												Options;

		_onCaretin():											void;
		_onCaretout():											void;

		captureText():											string;
		releaseText(captured: string):							void;
	}

	$.widget
	(	'eliza.unmarkedPrompt',
		$.eliza.prompt,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				label:					null,
				title:					null,
				placeholder:			null,
			},
			_setOption:									function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(key === 'placeholder')
					element.attr('placeholder', value);
				else
				if(key === 'label')
					element.attr('label', value);
				else
				if(key === 'title')
					element.attr('title', value);

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._setOptions
				(
					{
						label:			options.label		|| element.attr('label'),
						title:			options.title		|| element.attr('title'),
						placeholder:	options.placeholder	|| element.attr('placeholder'),
					}
				);

				widget._super();

				element
				.on('caretin',					() => widget._onCaretin())
				.on('caretout',					() => widget._onCaretout())
				.addClass('unmarkedPrompt')
				;
			},
			//#endregion
			//#region _onCaretin
			_onCaretin:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.parent().data('target', element);
				element.data('prior', widget.getValue());
			},
			//#endregion
			//#region _onCaretout
			_onCaretout:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.parent().data('target', null);

				widget.validate();
				if(!_.isEqual(widget.getValue(), element.data('prior')))
					element.trigger('update');
			},
			//#endregion
			//#region releaseText
			releaseText:							$.noop,
			//#endregion

		}
	);
}

interface JQueryElizaNamespace
{
	unmarkedPrompt(options?: Widget.UnmarkedPrompt.Options, element?: JQuery): Widget.UnmarkedPrompt.Widget;
}

interface JQuery
{
	unmarkedPrompt(...args: any[]):		any;
}
