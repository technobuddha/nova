namespace Widget.Definition
{
	export interface Options extends Widget.Picker.Options
	{
		definitions?:						StringDictionary<Definitions.Definition> | (() => StringDictionary<Definitions.Definition>);

		alternation?:						boolean;
		constant?:							boolean;
		definitionList?:					boolean;
		parameter?:							boolean;
		promptBuilder?:						boolean;
		schedule?:							boolean;
		synthesized?:						boolean;
		variable?:							boolean;
		user?:								boolean;
		system?:							boolean;
		question?:							boolean;
		internal?:							boolean;

		allowEdit?:							boolean;
	}

	export interface Widget	extends Widget.Picker.Widget
	{
		options:																		Options;

		_getDefinitions():																StringDictionary<Definitions.Definition>;
	}

	$.widget
	(	'eliza.definition',
		$.eliza.picker,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:					'Definition',
				placeholder:			'Definition',
				label:					'Definition',
				limitToChoices:			false,
				showMatchesOnly:		true,
				sortBy:					'none',
				highlightMatch:			'exact',
				bestMatchClass:			null,

				alternation:			true,
				constant:				true,
				definitionList:			true,
				parameter:				true,
				promptBuilder:			false,
				schedule:				true,
				synthesized:			false,
				variable:				true,
				user:					true,
				system:					true,
				question:				true,
				internal:				true,
				allowEdit:				true,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;

				widget._super();

				if(widget.pageState)
				{
					widget.pageState
					.on
					(	'DEFINITION:updated DEFINITION:removed',
						function(key)
						{
							if(!options.definitions)
								widget.validate();
						}
					)
				}

				element.addClass('definition definition-color')
				.attr('title', 'Select the Definition' + (options.allowEdit ? ', press F9 to add a new definition' : ''))
				.attr('spellcheck', 'false')
				//#region update
				.on
				(	'update',
					function()
					{
						widget.pageState.fire('DEFINITION:used');
					}
				);
				//#endregion
			},
			//#endregion
			//#region override(picker) _onFocus
			_onFocus:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				Errors.clear(element);
				element.removeAttr('definitionType');

				widget._super(event, ui);
			},
			//#endregion
			//#region override(editor) _onUpdate
			_onBlur:									function(event, ui)
			{
				let widget	= <Widget>this;

				widget.pageState.fire('DEFINITION:used');
				widget._super(event, ui);
			},
			//#endregion
			//#region override(picker) _getChoices
			_getChoices:								function()
			{
				let widget		= <Widget>this;

				return	_.keyBy(_.sortBy(_.map(widget._getDefinitions(), (d) => d.Name)));
			},
			//#endregion
			//#region _getDefinition
			_getDefinitions:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let definitions	= options.definitions;
				let lang		= element.closest('.assembly').attr('lang');

				return _.pickBy
				(	definitions
				?	_.isFunction(definitions) ? definitions() : definitions
				:	widget.pageState && widget.pageState.application ? widget.pageState.application.Definitions : {},
					function(definition)
					{
						return options[definition.$type.toSmallCase()] && Definitions.includeInDropDown(definition, lang);
/*
						if
						(	options[definition.$type.toSmallCase()] &&
							(	!definition.RetrieveFrom										||
								definition.RetrieveFrom === 'User'		&& options.user			||
								definition.RetrieveFrom === 'System'	&& options.system		||
								definition.RetrieveFrom === 'Question'	&& options.question		||
								definition.RetrieveFrom === 'Internal'	&& options.internal
							)
						)
						{
							if(definition instanceof Definitions.Variable)
							{
								if(!lang || !definition.Language || definition.Language === lang)
									return true;
							}
							else
								return true;
						}
						return false;
*/
					}
				)
				;
			},
			//#endregion
			//#region override(editor) _functionKey
			_functionKey:				function(event)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let pageState	= widget.pageState;

				if(!options.definitions)
				{
					if(pageState)
					{
						let application	= pageState.application;
						let page		= pageState.page;

						if(event.which === Keycode.f9				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.stopImmediatePropagation();
							event.preventDefault();

							let key			= widget._getText().toLowerCase();
							let definition	= $.extend({}, application.Definitions[key] || new Definitions.Alternation({ Name: widget._getText() }));

							element.blur();
							Dialogs.editDefinition(definition, pageState)
							.done
							(	function(object)
								{
									page.applicationPage('updateDefinition', object);

									Delay
									(	function()
										{
											widget.do(() => element.text(object.Name));
											element.trigger('update');
											widget.validate();
											Delay( function() { element.focus(); } );
										},
										150
									);
								}
							);
						}
					}
				}
			},
			//#endregion
			//#region override(undoable) validate
			validate:				function(errorMessage)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				if(!errorMessage)
				{
					let definitions		= widget._getDefinitions();
					let text			= element.getText();
					let lang			= element.closest('.assembly').attr('lang');

					element.removeAttr('definitionType');

					if(text !== String.empty)
					{
						if(text.toLowerCase() in definitions)
						{
							let	definition	= definitions[text.toLowerCase()];

							if(definition instanceof Definitions.Variable && lang && definition.Language && definition.Language !== lang)
								errorMessage = `${Languages.get(definition.Language).Name}  definition used within ${Languages.get(lang).Name}`;
							else
							{
								let	definitionError	= definition.validate(widget.pageState.application, true);
								if(definitionError)
									errorMessage = `${definition.Name}: ${definitionError}`;
								else
									element.attr('definitionType', definition.$type.toSmallCase());
							}
						}
						else
							errorMessage = `"${text}" is not a valid definition.`;
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	definition: JQueryUI.Widget;
}

interface JQuery
{
	definition(...args: any[]):		any;
}