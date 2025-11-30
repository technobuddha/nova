namespace Widget.MarkedPromptBindable
{
	import Value = Prompts.MarkedPromptBindable;

	export interface Options extends Widget.MarkedPromptComposite.Options
	{
	}

	export interface Widget extends Widget.MarkedPromptComposite.Widget
	{
		options:										Options;

		_setBindable(prompt: Value):					void;
		_getBindable(prompt: Value):					void;

		setValue(value: Value):							JQueryPromise<void>;
		getValue():										Value;
	}

	$.widget
	(	'eliza.markedPromptBindable',
		$.eliza.markedPromptComposite,
		<Widget>
		{
			//#region _create
			_create:								function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('markedPromptBindable')
				;
			},
			//#endregion
			//#region _setBindable
			_setBindable:							function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._setComposite(prompt);

				element.removeClass('bound unbound partially').addClass(prompt.bindingState());
				element.data('tags',				prompt.Tags);
				element.data('voiceTalent',			prompt.VoiceTalent);
				element.data('bindings',			prompt.Bindings);
			},
			//#endregion
			//#region _getBindable
			_getBindable:							function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._getComposite(prompt);
				prompt.Tags			= _.cloneDeep(element.data('tags'));
				prompt.VoiceTalent	= _.cloneDeep(element.data('voiceTalent'));
				prompt.Bindings		= _.cloneDeep(element.data('bindings'));
			},
			//#endregion
			//#region override(markedPromptComposite) setValue
			setValue:								function(prompt)
			{
				throw new Error('markedPromptBindable is an abstract widget');
			},
			//#endregion
			//#region override(markedPromptComposite) getValue
			getValue:								function()
			{
				throw new Error('markedPromptBindable is an abstract widget');
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	markedPromptBindable(options?: Widget.MarkedPromptBindable.Options, element?: JQuery): Widget.MarkedPromptBindable.Widget;
}

interface JQuery
{
	markedPromptBindable(...args: any[]):		any;
}

