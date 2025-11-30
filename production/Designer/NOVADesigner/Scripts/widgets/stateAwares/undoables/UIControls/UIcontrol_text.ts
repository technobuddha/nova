namespace Widget.UIcontrol_text
{
	export interface Options	extends Widget.UIControl.Options
	{
		disableEnterKey?:								boolean;			// when true, filter out enter key
		required?:										boolean;
		placeholder?:									string;
		noDuplicates?:									boolean;
		pattern?:										string;
		lang?:											string;
		autoSelect?:									boolean;
		trim?:											boolean;
		compressWhitespace?:							boolean;
		upperCase?:										boolean;
	}

	export interface Widget		extends Widget.UIControl.Widget
	{
		options:										Options;
		defaultElement:									string;

		_getSelect():									Do.Selection;

		setValue(value: string):						JQueryPromise<void>;
		getValue():										string;
	}

	$.widget
	(	'eliza.UIcontrol_text',
		$.eliza.UIcontrol,
		<Widget>
		{
			options:
			<Options>
			{
				disableEnterKey:		false,
				trim:					false,
				compressWhitespace:		false,
				upperCase:				false
			},
			defaultElement:				'<input>',
			//#region options
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				switch (key)
				{
					case 'placeholder':
						value = _.defaultTo(value, (options.required ? 'required' : null));
						if (value)
							element.attr('placeholder', value);
						else
							element.removeAttr('placeholder');
						break;
					case 'required':
						if (value)
							element.attr('required', 'required');
						else
							element.removeAttr('required');
						break;
					case 'pattern':
						if (value)
							element.attr('pattern', value);
						else
							element.removeAttr('pattern');
						break;
					case 'lang':
						if (value)
							element.attr('lang', value);
						else
							element.removeAttr('lang');
						break;
					case 'noDuplicates':
						if (value)
							element.attr('noDuplicates', 'true');
						else
							element.removeAttr('noDuplicates');
						break;
				}

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.data('select',		{ start: (element.get(0) as HTMLInputElement).selectionStart, end: (element.get(0) as HTMLInputElement).selectionEnd } )
				.addClass('UIcontrol_text')
				.attr('type',			'text')
				.attr('tabindex',		'0')
				.attr('autocomplete',	'off')
				.attr('required',		options.required		? 'required'			: null)
				.attr('placeholder',	options.placeholder		? options.placeholder	: options.required ? 'required' : null)
				.attr('noDuplicates',	options.noDuplicates	? 'true'				: null)
				.attr('pattern',		options.pattern)
				.attr('lang',			options.lang)
				//#region on nodeInserted
				.on
				(	'focus',
					function()
					{
						element.data('original', element.prop('value'));

						if(options.autoSelect)
							(element.get(0) as HTMLInputElement).select();
					}
				)
				//#endregion
				//#region on blur
				.on
				(	'blur',
					function()
					{
						let	text	= element.prop('value');

						if(options.trim)				text	= text.trim();
						if(options.compressWhitespace)	text	= text.compressWhitespace();
						if(options.upperCase)			text	= text.toUpperCase();

						element.prop('value', text);

						if(text !== element.data('original'))
							element.trigger('update');
					}
				)
				//#endregion
				//#region on input
				.on
				(	'input',
					function()
					{
						widget.validate();

						widget.do(() => element.data('value',	element.prop('value')).data('select',	widget._getSelect()));
					}
				)
				//#endregion
				//#region on focus select mouseup keydown
				.on
				(	'focus select mouseup keydown',
					function()
					{
						element
						.data('select', widget._getSelect());
					}
				)
				//#endregion
				//#region on keypress
				.on
				(	'keypress',
					function(event)
					{
						if(options.disableEnterKey && event.which === Keycode.enter)
						{
							event.stopPropagation();
							event.preventDefault();
						}
					}
				)
				//#endregion
				;
			},
			//#endregion
			//#region override(undoable) _getStateValue
			_getStateValue:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return	element.data('value');
			},
			//#endregion
			//#region override(undoable) _getStateSelect
			_getStateSelect:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return	element.data('select') as Do.Selection;
			},
			//#endregion
			//#region override(undoable) _setStateValue
			_setStateValue:				function(value, operation)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element
				.prop('value', value)
				.data('value',	value)
				.trigger('update')
				;

				widget.validate();
			},
			//#endregion
			//#region override(undoable) _setStateSelect
			_setStateSelect:		function(select)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.setSelectionRange(select.start, select.end, select.direction).focus();
			},
			//#endregion
			//#region override(undoable)  _applyReadOnly
			_applyReadOnly:				function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(readonly);

				element.attr('readonly',	readonly ? 'readonly' : null);
			},
			//#endregion
			//#region _getSelect
			_getSelect:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return	{
							start:		element.prop('selectionStart'),
							end:		element.prop('selectionEnd'),
							direction:	element.prop('selectionDirection')
						} as Do.Selection;
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(value)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					value	= _.defaultTo(value, String.empty);

					if(_.isString(value))
					{
						if(options.trim)				value	= value.trim();
						if(options.compressWhitespace)	value	= value.compressWhitespace();
						if(options.upperCase)			value	= value.toUpperCase();

						element
						.prop('value',	value)
						.data('value',	value)
						.data('select', widget._getSelect())
						;

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a string value');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let text	= element.prop('value') as string;

				if(options.trim)				text	= text.trim();
				if(options.compressWhitespace)	text	= text.compressWhitespace();
				if(options.upperCase)			text	= text.toUpperCase();

				return text;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol_text(options?: Widget.UIcontrol_text.Options, element?: JQuery): Widget.UIcontrol_text.Widget;
}

interface JQuery
{
	UIcontrol_text(...args: any[]):		any;
}

