namespace Widget.QuestionLabel
{
	export interface Options	extends Widget.Editor.Options
	{
		module?:						Modules.Module | (() => Modules.Module);
	}

	export interface Widget		extends Widget.Editor.Widget
	{
		options:						Options;

		setValue:						(label: string) => JQueryPromise<void>;
		getValue:						() => string;
	}

	$.widget
	(	'eliza.questionLabel',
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
				prefix:					'Q_',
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

				let pageState		= widget.pageState;
				let application		= pageState.application;
				let module			= _.isFunction(options.module)		? (<() => Modules.Module>options.module)()		: <Modules.Module>options.module;

				element
				.addClass('questionLabel')
				.attr('spellcheck', 'false')
				;
			},
			//#endregion
			//#region override(editor) _onFocus
			_onFocus:					function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);

				Errors.clear(element);
				if(widget._getText() === String.empty)
					widget._setText(ModuleComponents.Question.prefix).caret(ModuleComponents.Question.prefix.length);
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
			//#region override(editor) _beforeUpdate
			_beforeUpdate:				function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let component		= element.closest('.moduleComponent');
				let questionType	= component.attr('questionType');
				let id				= widget.pageState.stripPrefix(component.prop('id'));
				let label			= widget._getText();
				let prior			= _(widget.pageState.application.Labels).findKey(function(v) { return v === id; });

				if(questionType === 'Normal' && prior && prior !== label && ModuleComponents.Question.isValidLabel(prior) && ModuleComponents.Question.isValidLabel(label))
				{
					Bubble.show
					(
						{
							className:	'question',
							my:			'left bottom',
							at:			'left top',
							of:			element,
							duration:	8000,
							noClose:	true,
							contents:	$('<p>')
										.append($('<div>').text('Do you want to change all references to "Question ' + prior + '" to "Question ' + label + '" in this application?'))
										.append
										(	$('<div>').css('text-align', 'right')
											.append
											(	$('<button class="ui-state-default">').text('Yes').css({ margin: '4px', width: '36px' })
												.on
												(	'click',
													function()
													{
														$(this).closest('.bubble').remove();
														widget.pageState.page.applicationPage('search', { mode: 'text', search: '[Question ' + prior + ']', replaceWith: '[Question ' + label + ']', searchIn: 'all', matchCase: true, wholeWord: true } );
													}
												)
											)
											.append
											(	$('<button class="ui-state-default">').text('No').css({ margin: '4px', width: '36px' })
												.on
												(	'click',
													function()
													{
														$(this).closest('.bubble').remove();
													}
												)
											)
										)
						}
					);
				}

				return true;
			},
			//#endregion
			//#region override(editor) validate
			validate:					function(errorMessage)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let pageState		= widget.pageState;
				let component		= element.closest('.moduleComponent');
				let questionType	= component.attr('questionType');
				let label			= widget._getText();
				let id				= pageState.stripPrefix(component.prop('id'));

				if(questionType === 'Normal' || questionType === 'OpenEnded')
				{
					if(!errorMessage && pageState.page && !pageState.page.applicationPage('checkLabel', label, id))
						errorMessage = `Label "${label}" is in use.`;

					if(!errorMessage && label === ModuleComponents.Question.prefix)
						errorMessage = `Add text after "${ModuleComponents.Question.prefix}" in Question Label.`;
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
	questionLabel(options?: Widget.QuestionLabel.Options, element?: JQuery): Widget.QuestionLabel.Widget;
}

interface JQuery
{
	questionLabel(...args: any[]):		any;
}
