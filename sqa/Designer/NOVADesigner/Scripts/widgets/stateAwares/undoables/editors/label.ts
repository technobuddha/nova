namespace Widget.Label
{
	export interface Options	extends Widget.Editor.Options
	{
		module?:						() => Modules.Module;
		prefix?:						string;
		legend?:						string;
	}

	export interface Widget		extends Widget.Editor.Widget
	{
		options:						Options;

		setValue:						(label: string) => JQueryPromise<void>;
		getValue:						() => string;
	}

	$.widget
	(	'eliza.label',
		$.eliza.editor,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				pattern:				'[A-Z][A-Z0-9_]*',
				patternMessage:			'Must start with a letter have no spaces and consist of letters, numbers and underscore (_)',
				trim:					true,
				upperCase:				true,
				prefix:					String.empty,
				legend:					String.empty,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				widget._super();

				if(widget.pageState)
					widget.pageState.on('LABEL:updated LABEL:removed', function(label) { if(widget.getValue() === label) widget.validate(); });

				element
				.addClass('label-editor')
				.attr('spellcheck', 'false')
				;
			},
			//#endregion
			//#region override(editor) _onFocus
			_onFocus:					function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super(event, ui);

				Errors.clear(element);
				if(widget._getText() === String.empty)
					widget._setText(options.prefix).caret(options.prefix.length);
			},
			//#endregion
			//#region override(editor) _onBlur
			_onBlur:					function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!_.isEqual(widget.previousValue, widget.getValue()))
				{
					let lang	= element.closest('.assembly').attr('lang');
					let value	= widget.getValue();

					if(value.length > 3 && value[value.length - 3] === '_' && Languages.has(value.slice(-2).toLowerCase()))
						value	= value.slice(0, value.length - 3);

					if(lang !== 'en')
						value	= value + '_' + lang.toUpperCase();

					widget._setText(value);
					widget.validate();

					if(widget._beforeUpdate())
						element.trigger('update');
				}

				widget._super(event, ui);
			},
			//#endregion
			//#region override(editor) _onUpdate
			_onUpdate:					function(event, ui)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let application	= widget.pageState.application;
				let module		= options.module();

				if(!element.is('[errorID]'))
				{
					let page		= widget.pageState.page;
					let component	= element.closest('.moduleComponent');
					let id			= widget.pageState.stripPrefix(component.prop('id'));
					let label		= widget._getText();
					let prior		= _(application.Labels).findKey(function(v) { return v === id; });

					if(prior)
					{
						if(prior !== label)
						{
							page.applicationPage('removeLabel', prior, module.ModuleId);
						}
					}

					page.applicationPage('updateLabel', label, id, module.ModuleId);
				}
			},
			//#endregion
			//#region override(editor) validate
			validate:		function(errorMessage, skip)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				if(!skip)
				{
					let pageState		= widget.pageState;
					let component		= element.closest('.moduleComponent');
					let id				= pageState.stripPrefix(component.prop('id'));
					let label			= widget._getText();

					if(!Object.isNullUndefinedOrWhitespace(label))
					{
						if(!errorMessage && pageState.page && !pageState.page.applicationPage('checkLabel', label, id))
							errorMessage = `Label "${label}" is in use.`;

						if(!errorMessage && options.prefix !== String.empty && label === options.prefix)
							errorMessage = `Add text after "${options.prefix}" in ${options.legend} Label.`;
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(editor) setValue
			setValue:					function(label)
			{
				let widget	= <Widget>this;
				widget._setDirty(false);

				return $.Deferred<void>(function(defer)
				{
					if(label === null || _.isString(label))
					{
						widget._setText(label);
						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of String');
				}).promise();
			},
			//#endregion
			//#region override(editor) getValue
			getValue:					function()
			{
				let widget	= <Widget>this;

				return widget._getText();
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	label(options?: Widget.Label.Options, element?: JQuery): Widget.Label.Widget;
}

interface JQuery
{
	label(...args: any[]):		any;
}
