namespace Widget.DynamicPrompt
{
	export interface Options extends Widget.UnmarkedPrompt.Options
	{
		alternation?:				boolean;
		constant?:					boolean;
		parameter?:					boolean;
		promptBuilder?:				boolean;
		schedule?:					boolean;
		synthesized?:				boolean;
		variable?:					boolean;
	}

	export interface Widget extends Widget.UnmarkedPrompt.Widget
	{
		options:															Options;
		canEditFunctions:													boolean;
		spokenAs:															Definitions.SpokenAs;
		functions:															Functions.Function[];
		activeName:															string;

		_onEdit(event: JQueryEventObject, ui: any):							void;
		_onMenuSelectionChanged(event: JQueryEventObject, ui: any):			void;
		_openMenu():														JQuery;
		_getMenu():															JQuery;
		_closeMenu():														void;
		_displayMenu():														void;
		_definitionInfo():													void;
		setValue(dynamicPrompt:	Prompts.DynamicPrompt):						JQueryPromise<void>;
		getValue():															Prompts.DynamicPrompt;
		functionKey(event: number):											JQueryPromise<void>;
		setText(text: string):												void;
		getText():															string;
	}

	$.widget
	(	'eliza.dynamicPrompt',
		$.eliza.unmarkedPrompt,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				alternation:			true,
				constant:				true,
				definitionList:			true,
				parameter:				true,
				promptBuilder:			true,
				schedule:				false,
				synthesized:			true,
				variable:				true,
			},
			//#endregion
			//#region _create
			_create:									function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;

				widget._super();

				//#region when definitions updated
				if(widget.pageState)
				{
					widget.pageState
					.on
					(	'DEFINITION:updated DEFINITION:removed',
						function(key)
						{
							if(widget.getText().toLowerCase() === key)
								widget.validate();
						}
					)
					;
				}
				//#endregion

				element
				.attr('type', 'dynamicPrompt')
				.attr('spellcheck', 'false')
				.addClass('definition-color')
				.on('edit',					(event, ui) => widget._onEdit(event, ui))
				.on('menuSelectionChanged',	(event, ui) => widget._onMenuSelectionChanged(event, ui))
				.on('menuHover',			() => widget._definitionInfo())
				;
			},
			//#endregion
			//#region override(unmarkedPrompt) _onCaretin
			_onCaretin:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				widget._displayMenu();
			},
			//#endregion
			//#region override(unmarkedPrompt) _onCaretout
			_onCaretout:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let list	= widget._getMenu().children('ul');
				let li		= list.find('li.ui-state-highlight').first();

				if(li.length)
					element.text( li.text() );

				widget._closeMenu();
				widget._super();
			},
			//#endregion
			//#region _onEdit
			_onEdit:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.spokenAs		= null;
				widget.functions	= null;

				element.removeClass('functions');
				widget._displayMenu();
			},
			//#endregion
			//#region _onMenuSelectionChanged
			_onMenuSelectionChanged:					function(event, ui)
			{
				let widget	= <Widget>this;

				widget._definitionInfo();
			},
			//#endregion
			//#region _openMenu
			_openMenu:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.parent().promptList('openMenu');
			},
			//#endregion
			//#region _getMenu
			_getMenu:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.parent().promptList('getMenu');
			},
			//#endregion
			//#region _closeMenu
			_closeMenu:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.parent().promptList('closeMenu');
			},
			//#endregion
			//#region  _displayMenu
			_displayMenu:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(element.hasClass('caret') && widget.pageState && widget.pageState.application)
				{
					let application	= widget.pageState.application;
					let text		= widget.getText();
					let key			= text.toLowerCase();
					let menu		= widget._openMenu();
					let list		= menu.children('ul');
					let lang		= element.closest('.assembly').attr('lang');
					let matches		= {} as NumberDictionary<JQuery[]>;
					let count		= 0;
					let exactMatch	= false;
					let definitions = _.sortBy
									(	_.map
										(	_.filter
											(	_.values(application.Definitions),
												 (definition) =>	options[definition.$type.toSmallCase()]
																	&&	(	!(definition instanceof Definitions.Variable)
																		||	(!lang || !definition.Language || definition.Language === lang)
																		)
											),
											(d) => d.Name
										),
										(n) => n.toLowerCase()
									);

					widget.validate();

					if(text.length)
					{
						let matcher		 = new RegExp($.ui.autocomplete.escapeRegex(text), 'i');

						//#region find matches and rank them
						$.each
						(	definitions,
							function(i, name)
							{
								let output	= $();
								let matched	= false;
								let myScore	= 0;
								let myName	= name;

								if(name.toLowerCase() === text.toLowerCase())
								{
									myScore		= Infinity;
									matched		= true;
									output		= output.add($('<span class="matched">').text(name));
									name		= String.empty;
									exactMatch	= true;
								}
								else
								{
									for(;;)
									{
										let pos = name.search(matcher);

										if(pos === -1)	break;
										myScore	+= (pos === 0) ? 3 : 1;
										matched  = true;

										if(pos > 0)
											output	= output.add($('<span>').text(name.substr(0, pos)));
										output	 = output.add($('<span class="matched">').text(name.substr(pos, text.length)));
										name	 = name.slice(pos + text.length);
									}
								}

								if(name.length > 0)
									output	= output.add($('<span>').text(name));

								if(matched)
								{
									if(myScore in matches)
										matches[myScore].push(output);
									else
										matches[myScore] = [ output ];
									count++;
								}
							}
						);
						//#endregion
					}

					if(count === 0)
					{
						//#region if nothing matches, display all possible definitions
						$.each
						(	definitions,
							function(i, name)
							{
								list.append( $('<li class="ui-state-default">').text(name) );
							}
						);
						//#endregion
					}
					else
					{
						//#region build the drop-down list
						let highlight	= exactMatch;

						_.each
						(	_.keys(matches).sort(function(a, b) { return +b - +a; }),
							function(score)
							{
								_.each
								(	matches[score],
									function(value)
									{
										list.append( $('<li class="ui-state-default">').toggleClass('ui-state-highlight', highlight).append(value) );
										highlight = false;
									}
								);
							}
						);
						//#endregion
					}

					widget._definitionInfo();

					menu.show().position( { of:	element, my: 'left top', at: 'left bottom', collision: 'flip' });
				}
			},
			//#endregion
			//#region _definitionInfo
			_definitionInfo:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let menu			= widget._getMenu();
				let application		= widget.pageState.application;
				let hover			= menu.find('ul li.ui-state-hover');
				let highlight		= menu.find('ul li.ui-state-highlight');
				let name			= widget.activeName = hover.length > 0 ? hover.text() : highlight.length > 0 ? highlight.text() : widget.getText();
				let key				= name.toLowerCase();

				menu.children(':not(ul)').remove();

				widget.canEditFunctions		= false;

				if(key in application.Definitions)
				{
					let definition	= application.Definitions[key];
					let error		= options[definition.$type.toSmallCase()] ? definition.validate(application, true) : 'Not allowed in this content';
					let list		= $('<ul class="operations">');
					let info		= $('<div class="definitionInfo">')
					.append
					(	$('<div class="name">').text(name),
						$('<div class="type">').text(definition.legend()),
						error && $('<div class="error">').text(error),
						list
					);

					widget.canEditFunctions		=	(	!error
													&&	definition.canApplyFunctions()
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
								list.append( $('<li class="operation">').text(`Spoken As ${Definitions.spokenAsChoices[definition.SpokenAs]}`) );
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
						if(application instanceof Applications.SmsApplication)
						{
							if(definition instanceof Definitions.DefinitionList)
							{
								list.append( $('<li class="operation">').text(`Coordinator ${Definitions.coordinatorLegend[definition.Coordinator]}`) );
							}
						}
					}

					menu.append(info);
				}
				else
				{
					menu.append
					(	$('<div class="definitionInfo">')
						.append($('<div class="error">').text(`${name} is not a valid definition.`))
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
							.on('mousedown', () => element.parent().promptList('functionKey', Keycode.f8))
						:	null,
						$('<div class="tip">')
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
						.on('mousedown', () => element.parent().promptList('functionKey', Keycode.f9))
					)
				);
				//#endregion
			},
			//#endregion
			//#region override(prompt) validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let text	= widget.getText();

				if(!errorMessage)
				{
					if(text === String.empty)
					{
						errorMessage	= 'Definition name is missing.';
						element.removeAttr('definitionType');
					}
					else
					{
						if(widget.pageState && widget.pageState.application)
						{
							let application	= widget.pageState.application;
							let definition	= application.Definitions[text.toLowerCase()];
							let lang		= element.closest('.assembly').attr('lang');

							if(definition)
							{
								if
								(	definition instanceof Definitions.Variable
								&&	lang
								&&	definition.Language
								&&	definition.Language !== lang
								)
								{
									errorMessage = Languages.get(definition.Language).Name + ' definition used within ' + Languages.get(lang).Name;
								}
								else
								{
									let message	=	definition.validate(application, true);
									if(message)
										errorMessage = definition.Name + ': ' + message;
								}

								let type	=	definition.$type.toSmallCase();
								if(!errorMessage)
								{
									if(!options[type])
										errorMessage	= `${definition.$type} not allow in this context`;
								}

								element.attr('definitionType', definition.$type.toSmallCase());
							}
							else
							{
								errorMessage = '"' + text + '" is not defined.';
								element.removeAttr('definitionType');
							}
						}
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region functionKey
			functionKey:								function(keycode)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let pageState	= widget.pageState;
				let application	= pageState.application;
				let name		= widget.activeName;

				return $.Deferred<void>(function(defer)
				{
					if(keycode === Keycode.f8)
					{
						if(widget.canEditFunctions)
						{
							Dialogs.pane<Prompts.DynamicPrompt>
							(
								{
									pane:	$.eliza.editFunctions( { pageState: pageState.proxy } ).element,
									value:	name === widget.getText() ? widget.getValue() : new Prompts.DynamicPrompt({ Definition: name })
								}
							)
							.done
							(	function(prompt)
								{
									element.parent().promptList
									(	'do',
										function()
										{
											widget.setValue(prompt);
											element.trigger('update');
										}
									);
									defer.resolve();
								}
							)
							.fail
							(	function()
								{
									Delay
									(	() => widget._displayMenu(),
										50
									);
									defer.reject();
								}
							)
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
						(	function(newDefinition)
							{
								pageState.page.applicationPage('removeDefinition', key);
								pageState.page.applicationPage('updateDefinition', newDefinition);

								element.parent().promptList
								(	'do',
									function()
									{
										widget.setValue(new Prompts.DynamicPrompt({ Definition: newDefinition.Name }));
										element.trigger('update');
									}
								)
								defer.resolve();
							}
						)
						.fail(defer.reject);
					}
					else
						defer.reject();
				}).promise();
			},
			//#endregion
			//#region override(prompt) captureText
			captureText:						function()
			{
				let widget	= <Widget>this;
				let text	= widget.getText();

				if(text.trim() === String.empty)
					return String.empty;
				else
				if(widget.spokenAs || (widget.functions && widget.functions.length > 0))
					return `[${text}⦕${JSON.stringify({ SpokenAs: widget.spokenAs, Functions: widget.functions })}⦖]`;
				else
					return `[${text}]`;
			},
			//#endregion
			//#region override(unmarkedPrompt) releaseText
			releaseText:						function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(text.includes('⦕') && text.includes('⦖'))
				{
					let pos1	= text.indexOf('⦕');
					let pos2	= text.indexOf('⦖');
					let json	= JSON.parse(text.slice(pos1+1, pos2));

					widget.spokenAs		= json.SpokenAs;
					widget.functions	= json.Functions;
					text		= text.slice(0, pos1) + text.slice(pos2+1);

					element.addClass('functions');
				}
				else
					element.removeClass('functions');

				widget.setText(text);
				widget.validate();

			},
			//#endregion
			//#region override(prompt) setValue
			setValue:									function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(prompt instanceof Prompts.DynamicPrompt)
					{
						widget.setText(prompt.Definition);
						widget.canEditFunctions		= false;
						widget.spokenAs				= prompt.SpokenAs;
						widget.functions			= prompt.Functions;

						element.toggleClass('functions', !_.isNil(prompt.SpokenAs) || (!_.isNil(prompt.Functions) && prompt.Functions.length > 0));

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a DynamicPrompt');
				}).promise();
			},
			//#endregion
			//#region override(prompt) getValue
			getValue:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let prompt	= new Prompts.DynamicPrompt();

				prompt.SpokenAs		= widget.spokenAs;
				prompt.Functions	= widget.functions;
				prompt.Definition	= widget.getText();

				return prompt;
			},
			//#endregion
			//#region _setText
			setText:							function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.text(UI.normalizeText(text));
			},
			//#endregion
			//#region _getText
			getText:							function()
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
	dynamicPrompt(options?: Widget.DynamicPrompt.Options, element?: JQuery): Widget.DynamicPrompt.Widget;
}

interface JQuery
{
	dynamicPrompt(...args: any[]):		any;
}
