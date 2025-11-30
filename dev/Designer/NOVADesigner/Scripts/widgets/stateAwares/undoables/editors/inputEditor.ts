namespace Widget.InputEditor
{
	export interface Options	extends Widget.Editor.Options
	{
		type?:				'text' | 'number' | 'interval.short' | 'interval.long';
		min?:				number;
		max?:				number;

	}

	export interface Widget	extends Widget.Editor.Widget
	{
		options:							Options;

		_assignValue(value: string):		void;
	}

	//#region _patterns
	const	patterns	=
	{
		'integer':			'-?[0-9]+',
		'interval.short':	'([0-9]{2}\\:)?([0-9]{2}:)?[0-9]{2}',
		'interval.long':	'([0-9]{2}\\.)?([0-9]{2}:)?[0-9]{2}',
	};
	//#endregion

	$.widget
	(	'eliza.inputEditor',
		$.eliza.editor,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				type:		'text',
				min:		null,
				max:		null,
				required:	false,
				trim:		true,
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
				.addClass('inputEditor')
				.attr('placeholder', options.placeholder || element.attr('placeholder') || element.attr('label') || element.attr('title') || String.nbsp)
				.attr('pattern',	element.attr('pattern') || patterns[options.type])
				//#region on focus
				.on
				(	'focus',
					function()
					{
						if (options.readonly)
							return;
						widget.validate();
					}
				)
				//#endregion
				//#region on blur
				.on
				(	'blur',
					function()
					{
						if (options.readonly)
							return;
						widget.validate();
					}
				)
				//#endregion
				//#region on edit
				.on
				(	'edit',
					function()
					{
						$(this).trigger('validate');
					}
				);
				//#endregion
			},
			//#endregion
			//#region override(editor) _enter
			_enter:					function(event)
			{
				let widget	= this;
				let element	= widget.element;

				event.preventDefault();
				element.focusNext();
				return true;
			},
			//#endregion
			//#region override(editor) _arrowUp
			_arrowUp:		function(event)
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				event.preventDefault();
				if(!element.attr('errorID'))
				{
					if(options.type === 'number')
					{
						let n		= Number(widget._getText()) - 1;

						if(n > 0)
							widget._assignValue(Number(widget._getText()) - 1);
					}
					else
					if(options.type === 'interval.short')
					{
						let interval	= new Interval(widget._getText());

						if(interval.clicks > 1000)
						{
							interval.clicks -= 1000;
							widget._assignValue(interval.format('hh:mm:ss'));
						}
					}
					else
					if(options.type === 'interval.long')
					{
						let interval	= new Interval(widget._getText().replace('.', ':') + ':00');

						if(interval.clicks > 60000)
						{
							interval.clicks -= 60000;
							widget._assignValue(interval.format('dd.hh:mm'));
						}
					}
				}
			},
			//#endregion
			//#region override(editor) _arrowDown
			_arrowDown:					function(event)
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				event.preventDefault();

				if(!element.attr('errorID'))
				{
					if(options.type === 'number')
					{
						widget._assignValue(Number(widget._getText()) + 1);
					}
					else
					if(options.type === 'interval.short')
					{
						let interval	 = new Interval(widget._getText());

						interval.clicks += 1000;
						widget._assignValue(interval.format('hh:mm:ss'));
					}
					else
					if(options.type === 'interval.long')
					{
						let interval	 = new Interval(widget._getText().replace('.', ':') + ':00');

						interval.clicks += 60000;
						widget._assignValue(interval.format('dd.hh:mm'));
					}
				}
			},
			//#endregion
			//#region _assignValue
			_assignValue:	function(newValue)
			{
				let widget	= this;
				let element	= widget.element;
				if(widget._getText() !== widget._processText(newValue))
				{
					widget.do(() => widget._setText(newValue).trigger('input').trigger('update'));
				}
			},
			//#endregion
			//#region override(editor) validate
			validate:		function(errorMessage)
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.type === 'integer')
				{
					if(!errorMessage && widget._getText() !== String.empty)
					{
						let	val	= +widget._getText();

						if(!_.isNil(options.min) && !_.isNil(options.max))
						{
							if(val < options.min || val > options.max)
								errorMessage	= 'Value must be between ' + options.min + ' and ' + options.max + '.';
						}
						else
						if(!_.isNil(options.min))
						{
							if(val < options.min)
								errorMessage	= 'Value must be greater than or equal to ' + options.min + '.';
						}
						else
						if(!_.isNil(options.min))
						{
							if(val > options.max)
								errorMessage	= 'Value must be less than or equal to ' + options.max + '.';
						}
					}
				}

				return widget._super(errorMessage);
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	inputEditor(options?: Widget.InputEditor.Options, element?: JQuery): Widget.InputEditor.Widget;
}

interface JQuery
{
	inputEditor(...args: any[]):		any;
}

