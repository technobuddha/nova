namespace Widget.MarkedPromptComposite
{
	import Value = Prompts.MarkedPromptComposite;

	export interface Options extends Widget.MarkedPrompt.Options
	{
	}

	export interface Widget extends Widget.MarkedPrompt.Widget
	{
		options:								Options;

		_setComposite(prompt: Value):			void;
		_getComposite(prompt: Value):			void;

		setValue(value: Value):					JQueryPromise<void>;
		getValue():								Value;
	}

	$.widget
	(	'eliza.markedPromptComposite',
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
				.addClass('markedPromptComposite')
				;
			},
			//#endregion
			//#region _setComposite
			_setComposite:								function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let foption = { pageState: widget.pageState.proxy };

				element.empty().append(_.map(prompt.Fragments, (fragment) => fragment.widget(foption)));
			},
			//#endregion
			//#region _getComposite
			_getComposite:								function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children().each( function() { prompt.Fragments.push($(this).fragment('getValue')); });
			},
			//#endregion
			//#region override(prompt) validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children().each( function() { $(this).fragment('validate'); } );
				widget._super(errorMessage);
			},
			//#endregion
			//#region override(prompt) captureText
			captureText:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let capture	= String.empty;

				element.children().each( function() { capture += $(this).fragment('captureText'); } );
				return capture;
			},
			//#endregion
			//#region override(markedPrompt) setValue
			setValue:									function(prompt)
			{
				throw new Error('markedPromptComposite is an abstract widget');
			},
			//#endregion
			//#region override(markedPrompt) getValue
			getValue:									function()
			{
				throw new Error('markedPromptComposite is an abstract widget');
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	markedPromptComposite(options?: Widget.MarkedPromptComposite.Options, element?: JQuery): Widget.MarkedPromptComposite.Widget;
}

interface JQuery
{
	markedPromptComposite(...args: any[]):		any;
}
