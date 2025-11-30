namespace Widget.FunctionContainer
{
	//#region Options
	export interface Options extends Widget.Picker.Options
	{
		definitions?:						StringDictionary<Definitions.Definition> | (() => StringDictionary<Definitions.Definition>);

		alternation?:						boolean;
		constant?:							boolean;
		parameter?:							boolean;
		promptBuilder?:						boolean;
		definitionList?:					boolean;
		schedule?:							boolean;
		synthesized?:						boolean;
		variable?:							boolean;
		user?:								boolean;
		system?:							boolean;
		question?:							boolean;
		internal?:							boolean;

		allowEdit?:							boolean;

		/**
		 * When true, a button appears to the right. When clicked, it opens the Edit Functions dialog.
		 * Defaults to false.
		 */
		editFunctionsButton?:				boolean;
		/**
		 * When true and the user clicks Save on Edit functions or Edit Definitions, restore focus
		 * to the definitions field, exposing the menu.
		 */
		displayMenuAfterSaveEditors?:		boolean;

		/**
		 * Determines if the Edit Definition feature is available. (F9 key)
		 */
		allowEditDefinition?:				boolean;
	}
	//#endregion
	//#region Widget
	export interface Widget	extends Widget.Picker.Widget
	{
		options:																		Options;
		functionContainer:																Functions.IFunctionContainer;
		canEditFunctions:																boolean;
		spokenAs:																		Definitions.SpokenAs;
		functions:																		Functions.Function[];
		activeName:																		string;
		ignoreFocusEvents:																boolean;

		_getDefinitions():																StringDictionary<Definitions.Definition>;

		functionKey(keycode: number):													JQueryPromise<void>;
		getDefinitionInfo(name?: string, includeName? : boolean):						JQuery;
		setValue(value: Functions.IFunctionContainer):									JQueryPromise<void>;
		getValue():																		Functions.IFunctionContainer;
	}
	//#endregion

	$.widget
	(	'eliza.functionContainer',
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
				pickMenuClass:			'pickMenu functionContainerMenu',

				allowEdit:				true,
				destination:			'text',
				editFunctionsButton:	false,
				displayMenuAfterSaveEditors:	true,
				allowEditDefinition:	false
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;

				widget._super();

				if(_.isNil(options.alternation))	options.alternation		= true;
				if(_.isNil(options.constant))		options.constant		= true;
				if(_.isNil(options.definitionList))	options.definitionList	= true;
				if(_.isNil(options.parameter))		options.parameter		= true;
				if(_.isNil(options.schedule))		options.schedule		= false;
				if(_.isNil(options.synthesized))	options.synthesized		= widget.pageState && (widget.pageState.application instanceof Applications.SpeechApplication);
				if(_.isNil(options.variable))		options.variable		= true;
				if(_.isNil(options.user))			options.user			= true;
				if(_.isNil(options.question))		options.question		= false;
				if(_.isNil(options.internal))		options.internal		= true;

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
					);
				}

				element.addClass('functionContainer definition-color')
						.attr('spellcheck', 'false')
						.on('update',				() => widget.pageState.fire('DEFINITION:used'))
						.on('edit',					(event, ui) => widget._onEdit(event, ui))
						.on('editFunctions',		()=> widget.functionKey(Keycode.f8));

				if (options.editFunctionsButton)
				{
					let ef = $('<button>').addClass('functionContainer editFunctions');
					ef.button({
						icons: { primary: 'eliza-icon-function' },
						label: 'Edit Functions (F8)',
						text: false,
					});
					ef.on('click', function(event)
					{
						widget.functionKey(Keycode.f8);
					});
					element.after(ef);
				}
			},
			//#endregion
			//#region override(picker) _onFocus
			_onFocus:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!widget.ignoreFocusEvents)
					widget._super(event, ui);
			},
			//#endregion
			//#region override(editor) _onBlur
			_onBlur:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(!widget.ignoreFocusEvents)
				{
					let list	= widget.getMenu().children('ul');
					let li		= list.find(`li.${options.highlightClass}`).first();

					if(li.length)
						widget._setText( li.text() );

					widget.closeMenu();
					widget._super();

					widget.pageState.fire('DEFINITION:used');
					widget._super(event, ui);
				}
			},
			//#endregion
			//#region override(editor) _onEdit
			_onEdit:					function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);

				widget.spokenAs		= null;
				widget.functions	= null;

				element.removeClass('functions');
				widget._displayMenu();
				widget.validate();
			},
			//#endregion
			//#region  override(picker) _onMenuSelect
			_onMenuSelect:					function(event, ui)
			{
				let widget	= <Widget>this;

				widget._renderMenuExtras();
			},
			//#endregion
			//#region override(picker) _onMenuHover
			_onMenuHover:								function()
			{
				let widget	= <Widget>this;

				widget._renderMenuExtras();
			},
			//#endregion
			//#region override(picker) _getChoices
			_getChoices:								function()
			{
				let widget		= <Widget>this;

				return	_.keyBy(_.sortBy(_.map(widget._getDefinitions(), (d) => d.Name)));
			},
			//#endregion
			//#region override(picker) _renderMenuExtras
			_renderMenuExtras:			function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let menu		= widget.getMenu();
				let application	= widget.pageState.application;
				let hover		= menu.find(`ul li.${options.hoverClass}`);
				let highlight	= menu.find(`ul li.${options.highlightClass}`);
				let name		= widget.activeName = hover.length > 0 ? hover.text() : highlight.length > 0 ? highlight.text() : widget._getText();
				let key			= name.toLowerCase();

				menu.children(':not(ul)').remove();

				widget.canEditFunctions	= false;

				if(key in application.Definitions)
				{
					let info = widget.getDefinitionInfo(name, true);
					if (info)
					{
						widget.canEditFunctions = true;

						menu.append(info);
					}
				}
				else
				{
					menu.append
					(	$('<div class="definitionInfo">')
						.append($('<div class="error">').text(Object.isNullUndefinedOrWhitespace(name) ? String.empty : `${name} is not a valid definition.`))
					);
				}

				//#region tips
				menu.append
				(	$('<div class="tips">')
					.append
					(	widget.canEditFunctions
						?	$('<div class="tip">')
							.append
							(	$('<div class="key">').text('F8'),
								$('<div class="message">').text('Apply functions.')
							)
							.on('mousedown', () => widget.functionKey(Keycode.f8))
						:	null,
						options.allowEditDefinition
						? $('<div class="tip">')
						.append
						(	$('<div class="key">').text('F9'),
							$('<div class="message">')
							.text
							(	key in application.Definitions
								?	`Edit definition "${application.Definitions[key].Name}"`
								:	name === String.empty
									? 'Add new definition'
									: `Add definition "${name}"`
							)
						)
						.on('mousedown', () => widget.functionKey(Keycode.f9))
						: null
					)
				);
				//#endregion
			},
			//#region override(picker) getDefinitionInfo
			/**
			 * Returns a jquery object that displays various info about the definition and functions.
			 * @param name - The definition name to shown. Use null to use the current one.
			 * @param includeName - Includes the definition name in the content displayed.
			 * @returns JQuery object or null
			 */
			getDefinitionInfo:			function(name, includeName)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let application	= widget.pageState.application;
				name = name ? name : widget._getText();
				let key			= name.toLowerCase();

				if(key in application.Definitions)
				{
					let definition	= application.Definitions[key];
					let error		= options[definition.$type.toSmallCase()] ? definition.validate(application, true) : 'Not allowed in this content';
					let list		= $('<ul class="operations">"');
					let info = $('<div class="definitionInfo">');
					if (includeName)
						info.append($('<div class="name">').text(name));
					info.append
					(
						$('<div class="type">').text(definition.legend()),
						error && $('<div class="error">').text(error),
						list
					);


					if((widget.functions && widget.functions.length) || !_.isNil(widget.spokenAs))
					{
						let spokenAs	= definition.spokenAs();

						_.each
						(	widget.functions,
							function(fn)
							{
								let operation	= Functions.operations[fn.Operation];
								let procedure	= operation && operation.procedures[fn.Procedure];
								let desc		= `${operation.legend} ${procedure.resolveLegend()} ${_.join(_.map(procedure.arguments,
									(a, i) => `${_.defaultTo(a.before, String.empty)} ${fn.Arguments[i]} ${_.defaultTo(a.after, String.empty)}`), String.space)}`
												.compressWhitespace().trim();

								list.append( $('<li class="operation function">').text(desc));

								spokenAs	= procedure.spokenAs;;
							}
						);

						spokenAs	= widget.spokenAs || spokenAs;

						if(application instanceof Applications.SpeechApplication)
						{
							if
							(	definition instanceof Definitions.Alternation
							||	definition instanceof Definitions.Variable
							||	definition instanceof Definitions.Constant
							)
							{
								if(Object.isNullUndefinedOrWhitespace(spokenAs))
									list.append( $('<li class="operation">').text('Recorded by Voice Talent') );
								else
									list.append( $('<li class="operation function">').text(`Spoken As ${Definitions.spokenAsChoices[spokenAs]}`) );
							}
							else
							if
							(	definition instanceof Definitions.Parameter
							||	definition instanceof Definitions.DefinitionList
							)
							{
								list.append( $('<li class="operation">').text(`Spoken As ${Definitions.spokenAsChoices[spokenAs]}`) );
							}
						}
					}
					else
					{
						if(application instanceof Applications.SpeechApplication)
						{
							if
							(	definition instanceof Definitions.Alternation
							||	definition instanceof Definitions.Variable
							||	definition instanceof Definitions.Constant
							)
							{
								let speakable = definition as Definitions.ISpeakable;

								if(Object.isNullUndefinedOrWhitespace(speakable.SpokenAs))
									list.append( $('<li class="operation">').text('Recorded by Voice Talent') );
								else
									list.append( $('<li class="operation function">').text(`Spoken As ${Definitions.spokenAsChoices[speakable.SpokenAs]}`) );
							}
							else
							if(definition instanceof Definitions.Parameter)
							{
								list.append( $('<li class="operation">').text(`Spoken As ${Definitions.spokenAsChoices[widget.spokenAs]}`) );
							}
							else
							if(definition instanceof Definitions.DefinitionList)
							{
								list
								.append
								(	$('<li class="operation">').text(`Coordinator ${Definitions.coordinatorLegend[definition.Coordinator]}`),
									$('<li class="operation">').text(`Spoken as ${Definitions.spokenAsChoices[definition.Coordinator === 'Count' ? 'Number' : 'List']}`)
								);
							}
							else
							if(definition instanceof Definitions.Synthesized)
							{
								list.append( $('<li class="operation">').text(`Synthesis Type ${Definitions.synthesisType[definition.SynthesisType]}`) );
							}
						}
						else
						if
						(	application instanceof Applications.SmsApplication
						||	application instanceof Applications.EmailApplication
						)
						{
							if(definition instanceof Definitions.DefinitionList)
							{
								list.append( $('<li class="operation">').text(`Coordinator ${Definitions.coordinatorLegend[definition.Coordinator]}`) );
							}
						}
					}

					return info;
				}
				return null;
			},
			//#endregion
			//#region override(editor) _functionKey
			_functionKey:				function(event)
			{
				let widget	= <Widget>this;

				if(event.which === Keycode.f8 || event.which === Keycode.f9)
				{
					event.stopImmediatePropagation();
					event.preventDefault();

					widget.functionKey(event.which);
				}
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
					}
				)
				;
			},
			//#endregion
			//#region override(picker) validate
			validate:				function(errorMessage)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				if(!errorMessage)
				{
					let definitions		= widget._getDefinitions();
					let text			= widget._getText();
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
			//#region override(picker) setValue
			setValue:									function(fc)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let application	= widget.pageState.application;

				return $.Deferred<void>(function(defer)
				{
					if(_.isObjectLike(fc) && 'Functions' in fc)
					{
						let definition	= application.Definitions[fc.Definition.toLowerCase()];

						widget._setText(fc.Definition);
						widget.functionContainer	= fc;
						widget.canEditFunctions		= definition && options[definition.$type.toSmallCase()] && !(definition.validate(application, true));
						widget.spokenAs				= fc.SpokenAs;
						widget.functions			= fc.Functions;

						element.toggleClass('functions', !_.isNil(fc.SpokenAs) || (!_.isNil(fc.Functions) && fc.Functions.length > 0));

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a DynamicPrompt');
				}).promise();
			},
			//#endregion
			//#region override(picker) getValue
			getValue:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let fc		= _.clone(widget.functionContainer) as Functions.IFunctionContainer;

				fc.Definition	= widget._getText();
				fc.Functions	= widget.functions;

				if(widget.pageState && (widget.pageState.application instanceof Applications.SpeechApplication))
					fc.SpokenAs	= widget.spokenAs;

				return fc;
			},
			//#endregion
			//#region functionKey
			functionKey:								function(keycode)
			{
				let widget				= <Widget>this;
				let element				= widget.element;
				let options				= widget.options;
				if ((keycode !== Keycode.f8) && (keycode !== Keycode.f9))
					return;
				if (!options.allowEditDefinition && (keycode === Keycode.f9))
					return;

				let pageState			= widget.pageState;
				let application			= pageState.application;
				let name				= widget.activeName;

				widget.closeMenu();

				$.Deferred<string>(function(defer)
				{
					if(keycode === Keycode.f8)
					{
						let canEdit = widget.canEditFunctions;
						if (canEdit)
						{
							if (element.find('.error').length > 0)
							{
								Bubble.show( { my: 'left bottom', at: 'left top', of: element, contents:
									'Fix the error associated with the definition first.', duration: 4000 } );
								defer.reject();
								return;
							}
							else
							{
								let name = widget._getText().toLowerCase();
								if (name)
								{
									let def = widget.pageState.application.Definitions[name];
									if (def)
									{
										if (!def.canApplyFunctions())
										{
											Bubble.show( { my: 'left bottom', at: 'left top', of: element, contents:
												'This definition type does not support functions.', duration: 4000 } );
											defer.reject();
											return;
										}
									}
									else
										canEdit = false;
								}
							}
						}

						if(canEdit)
						{
							widget.ignoreFocusEvents	= true;

							Dialogs.pane<Functions.IFunctionContainer>
							(
								{
									pane:	$.eliza.editFunctions( { pageState: pageState.proxy } ).element,
									value:	name === widget._getText() ? widget.getValue() : { Definition: name, Functions: [] }
								}
							)
							.done
							(	function(fc)
								{
									widget.do
									(	function()
										{
											widget.setValue(fc)
												.done(function()
												{
													element.trigger('update');
													defer.resolve(name);
												})
												.fail(defer.reject);
										}
									);

								}
							)
							.fail(defer.reject);
						}
						else
						{
							Bubble.show( { my: 'left bottom', at: 'left top', of: element, contents: 'You must select a legal definition before applying functions to it.', duration: 4000 } );
							defer.reject();
						}
					}
					else
					if(keycode === Keycode.f9)
					{
						let key				= name.toLowerCase();
						let oldDefinition	= $.extend({}, pageState.application.Definitions[key] || new Definitions.Alternation({ Name: name }));

						Dialogs.editDefinition(oldDefinition, widget.pageState)
						.done
						(	function(newDefinition, autoRename)
							{
								pageState.page.applicationPage('removeDefinition', key);
								pageState.page.applicationPage('updateDefinition', newDefinition);

								widget.do
								(	function()
									{
										widget.setValue({ Definition: newDefinition.Name, Functions: [] })
											.done(function()
											{
												element.trigger('update');
												if (autoRename)
													pageState.page.applicationPage('renameDefinition', oldDefinition.Name, newDefinition.Name);
												defer.resolve(newDefinition.Name);
											})
											.fail(defer.reject);
									}
								);

							}
						)
						.fail(defer.reject);
					}
				})
				.done
				(	function(definitionName)
					{
						widget.ignoreFocusEvents	= false;
				// the dialog is still open. Wait for it to close before updating the screen
						Delay(function()
						{
							if (options.displayMenuAfterSaveEditors)
							{
								element.focus();
								widget._displayMenu();
							}
							var range = document.createRange();

							widget._setText(definitionName);

							var node = element.get(0).firstChild;
							range.setStart(node, 0);
							range.setEnd(node, definitionName.length);

							var current = document.getSelection();
							current.removeAllRanges();
							current.addRange(range);

							if (!options.displayMenuAfterSaveEditors)
								widget.closeMenu();

							widget.validate();
						});
					}
				)
				.fail(function()
					{
						widget.ignoreFocusEvents	= false;
						Delay(function()
						{
							element.focus();
							widget._displayMenu();
						});
					});
			},
			//#endregion
			//#region setText
			_setText:							function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.text(UI.normalizeText(text));
			},
			//#endregion
			//#region getText
			_getText:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return UI.denormalizeText(element.text());
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	functionContainer(options?: Widget.FunctionContainer.Options, element?: JQuery): Widget.FunctionContainer.Widget
}

interface JQuery
{
	functionContainer(...args: any[]):		any;
}