namespace Widget.ModulePane
{
	export interface Options		extends Widget.Pane.Options
	{
		openProperties?:				boolean;
		priority?:						number;
	}

	export interface Widget			extends Widget.Pane.Widget
	{
		options:												Options;

		moduleLoaded:											boolean;
		module:													Modules.Module;
		lastSave:												Modules.Module;
		split:													string;
		display:												string;

		_onTested(event: JQueryEventObject):					void;
		_enableWhenSelected(allowLocked: boolean):				boolean;
		_readonly():											void;
		_editable():											void;
		_manageSheets():										void;
		_applicationPropertiesUpdated():						void;
		_createLanguageButton(name: string, lang: string):		JQuery;
		_setLanguageLock(code: string):							void;
		_clearLanguageLock():									void;
		_createTranslateButtons():								Tools.Button[];

		saveModule():											Modules.Module;
		setValue(module: Modules.Module):						JQueryPromise<void>;
		getValue():												Modules.Module;
		assemblies():											JQuery;
	}

	$.widget
	(	'eliza.modulePane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				String.empty,
				openProperties:		false,
				priority:			1,
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(key === 'dirty')
				{
					if(value)
					{
						widget.pageState.fire('MODULE:edited', element);

						if(!element.hasClass('open'))
							widget.pageState.page.applicationPage('openModule', +element.attr('key'))
					}
				}
				else
				if(key === 'priority')
				{
					element.find('.assembly').assembly('option', key, value);
				}
				else
				if(key === 'abort')		//TODO NOVA-1350 shouldn't be property
				{
					element.find('.assembly').each( function() { $(this).assembly('abort'); } );
				}

				widget._super(key, value);

				element
				.on('tested',	(event) => widget._onTested(event))
				;
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget				= <Widget>this;
				let element				= widget.element;

				widget._super();
				widget.moduleLoaded		= false;

				if(widget.pageState)										//TODO NOVA-1350 ^LOOK UP THERE
				{
					widget.pageState
					//#region on PAGE:readonly
					.on
					(	'PAGE:readonly',
						function()
						{
							widget._readonly();
						}
					)
					//#endregion
					//#region on PAGE:editable
					.on
					(	'PAGE:editable',
						function()
						{
							widget._editable();
						}
					)
					.on
					(	'PAGE:mode',
						function(mode)
						{
							if(element.hasClass('active'))
								widget._manageSheets();
						}
					)
					.on
					(	'APPLICATION:propertiesUpdated',
						function()
						{
							widget._applicationPropertiesUpdated();
						}
					)
					.on
					(	'MODULE:setLanguageLock',
						function(code: string)
						{
							widget._setLanguageLock(code);
						}
					)
					.on
					(	'MODULE:clearLanguageLock',
						function()
						{
							widget._clearLanguageLock();
						}
					)
					//#endregion
					;
				}

				element
				.addClass('modulePane')
				.append
				(	$('<div class="strip eliza-widget-strip">')
					.append( $('<div class="left">') )
					.append( $('<div class="right">') )
				)
				.append( $('<div class="contents">' ) )
				//#region on sized
				.on
				(	'sized',
					function()
					{
						element.find('.assembly').each((i, e) => $(e).triggerHandler('sized'));
					}
				)
				//#endregion
				//#region on emailpreview
				.on
				(	'emailpreview',
					function()
					{
						let application		= widget.pageState.application;
						let module = widget.getValue();
						if (!(module instanceof Modules.EmailModule))
							throw new Error();
						let myeditorid		= element.find('.assembly.active').find('.ckeditor').prop('id');
						let myeditor		= CKEDITOR.instances[myeditorid];
						let definitionList	= HTMLEditor.getDefinitionsUsedInWidgets(myeditor.getData(), application);
						// add definitions from LanguageData in Application and current module,
						// mostly because Preheader is used in the Email Preview
						Definitions.addDefinitionsNames(application, definitionList, application);
						Definitions.addDefinitionsNames(module, definitionList, application);
/*
						let moreDefs = application.scanDefinitions().concat(widget.module.scanDefinitions());
						for (let i = 0; i < moreDefs.length; i++)
						{
							let def = application.Definitions[moreDefs[i]];

							definitionList.push(def ? def.Name : moreDefs[i]);
						}
*/
						HTMLPreview.edit
						(	definitionList,
							application,
							myeditor
						);
					}
				)
				//#endregion
			},
			//#endregion
			//#region override(pane) _beforeCloseOptions
			/*
				*	@description			Override the default before close options
				*							Since a module saveAs isn't actually performing a saveAs to the
				*							server, prompt the user to keep the changes rather than
				*							saveAs them.
				*/
			_beforeCloseOptions:		function()
			{
				return	{
							save:	{ text: 'Keep changes', icons: { primary: 'ui-icon-check' } }
						}
			},
			//#endregion
			//#region override(pane) _close
			/*
				*	@description			After the base _close resolves, clean up the assemblies and refresh the profile sheet
				*/
			_close:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					widget.deactivate();
					element.removeClass('active').removeClass('open').hide();
					widget.pageState.fire('MODULE:closed', element);
					widget._trigger('closed', null, { widget: widget } );
					widget.abandonUndo();

					if(widget.originalPage)
						widget.originalPage.closePane(element);

					defer.resolve();
				}).promise();
			},
		//	//#endregion
			//#region override(pane) _discardChanges
			/*
				*	@description			Override the base method to inform the application page that this module has discarded changes
				*/
			_discardChanges:			function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let page		= widget.pageState.page;

				return $.Deferred<void>(function(defer)
				{
					widget._setOption('dirty', false);
					if(options.transient)
					{
						page.applicationPage('deleteModule', widget.module.ModuleId);
						defer.reject();			// since the module wasn't actually reverted to it's prior state, we reject the defer
					}
					else
					{
						page.applicationPage('discardModuleChanges', Modules.deserialize(widget.lastSave));
						defer.resolve();
					}
				}).promise();
			},
			//#endregion
			//#region override(pane) _save
			/*
				*	@description			this is not a real saveAs to server. It merely captures the UI content into a module object
				*							and registers it with the ApplicationPage for later saving.
				*/
			_save:					function()
			{
				let widget	= <Widget>this;
				let page	= widget.pageState.page;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							let	value	= widget.getValue();

							if(widget.lastSave.Name !== value.Name)
								widget.pageState.fire('MODULE:renamed', value.ModuleId, widget.lastSave.Name, value.Name);

							page.applicationPage
							(	'saveModule',
								widget.lastSave = value
							)
							.done
							(	function()
								{
									widget._setOption('dirty', false);
									widget._setOption('title', widget.lastSave.Name);
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region overrride(pane) _createToolbar
			_createToolbar:			function()
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				let element			= widget.element;
				let pageState		= widget.pageState;
				let activeAssembly	= () => element.find('.assembly.active.left');	// all commands are limited to left side of language splitter because we don't have a way to make one 'active' 
				let isComponent		= () => activeAssembly().hasClass('componentAssembly');
				let whenSelected	= (allowLocked?: boolean) =>
				{
					let selected	= element.find('.assembly.active').find('.moduleComponent.selected' + (allowLocked ? '' : ':not(.locked)'));

					if(selected.length > 0)
						return allowLocked || selected.find('.locked').length === 0;
					else
						return false;
				}

		return	[
					//#region Preview (email)
					new Tools.Button
					(
						{
							icon:		'ui-icon-comment',
							label:		'Preview',
							onClick:	() => { element.trigger('emailpreview'); },
							enabled:	() => { return activeAssembly().hasClass('email'); },
							visible:	() => { return activeAssembly().hasClass('email'); }
						}
					),
					//#endregion
					//#region separator
					new Tools.Seperator
					(
						{
							visible:	() => { return isComponent(); }
						}
					),
					//#endregion
					//#region Copy
					new Tools.Button
					(
						{
							icon:		'ui-icon-copy',
							label:		'Copy',
							onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('copy'); },
							enabled:	() => { return whenSelected(true); },
							visible:	() => { return !pageState.isEditable && isComponent(); },
						}
					),
					//#endregion
					//#region Select
					new Tools.Button
					(
						{
							icon:		'ui-icon-flag',
							label:		'Select all',
							className:	'wider',
							onClick:	() => { activeAssembly().assembly('selectAll', true); },
							enabled:	() => { return _.some(activeAssembly().find('.moduleComponent:not(.selected)'), (m) => $(m).parents('.selected').length === 0);},
							visible:	() => { return !pageState.isEditable && isComponent(); }
						}
					),
					//#endregion
					//#region Deselect
					new Tools.Button
					(
						{
							icon:		'ui-icon-cancel',
							label:		'Deselect all',
							className:	'wider',
							onClick:	() => { activeAssembly().assembly('clearSelection'); },
							enabled:	() => { return activeAssembly().find('.moduleComponent.selected').length > 0 },
							visible:	() => { return !pageState.isEditable && isComponent(); }
						}
					),
					//#endregion
					//#region Ribbon
					new Tools.Ribbon
					(
						{
							name:		'module',
							visible:	() => { return pageState.isEditable && isComponent(); },
							sections:
							[
								//#region Edit
								new Tools.RibbonSection
								(
									{
										label:		'Edit',
										tools:
										[
											//#region Cut
											new Tools.Button
											(
												{
													icon:		'ui-icon-scissors',
													label:		'Cut',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('cut'); },
													enabled:	() => { return whenSelected(false); }
												}
											),
											//#endregion
											//#region Copy
											new Tools.Button
											(
												{
													icon:		'ui-icon-copy',
													label:		'Copy',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('copy'); },
													enabled:	() => { return whenSelected(true); },
												}
											),
											//#endregion
											//#region Paste
											//new Tools.Button
											//(
											//	{
											//		icon:		'ui-icon-clipboard',
											//		label:		'Paste',
											//		onClick:	() => { activeAssembly().assembly('paste', activeAssembly().find('.assemblyComponentInserter').last()); },
											//		enabled:	() => { return widget.moduleLoaded && InternalClipboard.type === 'moduleComponents'; }
											//	}
											//),
											//#endregion
											new Tools.Seperator(),
											//#region Delete
											new Tools.Button
											(
												{
													icon:		'ui-icon-trash',
													label:		'Delete',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('remove'); },
													enabled:	() => { return whenSelected(false); }
												}
											),
											//#endregion
											//#region Move
											new Tools.Button
											(
												{
													icon:		'ui-icon-arrow-4',
													label:		'Move',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('move'); },
													enabled:	() => { return whenSelected(false); },
													visible:	false,
												}
											),
											//#endregion
											new Tools.Seperator(),
											//#region Select
											new Tools.Button
											(
												{
													icon:		'ui-icon-flag',
													label:		'Select all',
													className:	'wider',
													onClick:	() => { activeAssembly().assembly('selectAll', true); },
													enabled:	() => { return _.some(activeAssembly().find('.moduleComponent:not(.selected)'), (m) => $(m).parents('.selected').length === 0);},
												}
											),
											//#endregion
											//#region Deselect
											new Tools.Button
											(
												{
													icon:		'ui-icon-cancel',
													label:		'Deselect all',
													className:	'wider',
													onClick:	() => { activeAssembly().assembly('clearSelection'); },
													enabled:	() => { return activeAssembly().find('.moduleComponent.selected').length > 0; },
												}
											),
											//#endregion
										]
									}
								),
								//#endregion
								//#region Prompts
								new Tools.RibbonSection
								(
									{
										label:		'Prompts',
										visible:	() => { return widget.module instanceof Modules.VoiceModule; },
										tools:
										[
											//#region Mark
											new Tools.Button
											(
												{
													icon:		'ui-icon-locked',
													label:		'Mark',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('mark'); },
													enabled:	() => { return widget.moduleLoaded && activeAssembly().find('.unmarked .unmarkedPrompt:not([errorID])').length >  0; }
												}
											),
											//#endregion
											//#region Unmark
											new Tools.Button
											(
												{
													icon:		'ui-icon-unlocked',
													label:		'Unmark',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('unmark'); },
													enabled:	() => { return widget.moduleLoaded && activeAssembly().find('.marked').length > 0; }
												}
											),
											//#endregion
											//#region Auto-bind
											new Tools.Button
											(
												{
													icon:		'ui-icon-bullet',
													label:		'Auto bind',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('autoBind'); },
													enabled:	() => { return widget.moduleLoaded && activeAssembly().find('.partially, .unbound').length > 0 &&
																		element.find('[name=voiceTalent][lang=' + activeAssembly().attr('lang') + ']').val();
																	  }
												}
											),
											//#endregion
											//#region Manual
											new Tools.Button
											(
												{
													icon:		'ui-icon-radio-on',
													label:		'Manual',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('manualBind'); },
													enabled:	() => { return widget.moduleLoaded &&
																		activeAssembly().find('.bound, .partially, .unbound').length > 0 &&
																		element.find('[name=voiceTalent][lang=' + activeAssembly().attr('lang') + ']').val();
																	  }
												}
											),
											//#endregion
											//#region Unbind
											new Tools.Button
											(
												{
													icon:		'ui-icon-radio-off',
													label:		'Unbind',
													onClick:	() => { $('.target').removeClass('target'); activeAssembly().assembly('unbind'); },
													enabled:	() => { return widget.moduleLoaded && activeAssembly().find('.partially, .bound').length > 0; }
												}
											),
											//#endregion
										]
									}
								),
								//#endregion
								//#region Translate
								// Only visible when there are multiple languages in the module and its not a Flow module
								new Tools.RibbonSection
								(
									{
										label:		'Translate',
										visible:	() =>
										{
											return widget.module instanceof Modules.VoiceModule &&
												pageState.application.Languages.length > 1;
										},
										tools: widget._createTranslateButtons()
									}
								),
								//#endregion
							]
						}
					),
					//#endregion
				] as Array<Tools.Item>;
			},
			//#endregion
			//#region _onTested
			_onTested:				function(event)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let contents	= element.children('.contents');
				let oldState	= element.hasClass('passed') ? true : element.hasClass('failed') ? false : null;
				let passed		= 0;
				let failed		= 0;
				let	total		= 0;

				contents.find('.componentAssembly:not(.answeringMachine, .endOfCampaignMessage)').each
				(	function()
					{
						++total;
						if($(this).hasClass('passed'))	++passed;
						if($(this).hasClass('failed'))	++failed;
					}
				);

				if(passed === total)
					element.removeClass('failed').addClass('passed');
				else
				if(failed > 0)
					element.removeClass('passed').addClass('failed');
				else
					element.removeClass('passed failed');

				let newState	= (element.hasClass('passed') ? true : element.hasClass('failed') ? false : null);

				if(oldState !== newState)
					widget.pageState.fire('MODULE:tested', widget.module.ModuleId, newState);
			},
			//#endregion
			//#region _readonly
			_readonly:				function()		//NOVA-1350 TODO eliminate
			{
				let widget	= <Widget>this;

				widget._renderToolbar();
			},
			//#endregion
			//#region _editable
			_editable:			function()			//NOVA-1350 TODO elimnate
			{
				let widget	= <Widget>this;

				widget._renderToolbar();
			},
			//#endregion
			//#region _manageSheets
			_manageSheets:		function()
			{
				let widget	= <Widget>this;
				let mode	= widget.pageState.mode;

				if (widget.pageState.application instanceof Applications.EmailApplication)
				{
					SheetManager.execute
					(
						{
							visible:	[ '.modulesSheet', '.definitionsSheet' ],
							invisible:	[ '.previewSheet', '.profileSheet' ],
							minimize:	[ '.explorerSheet' ],
						}
					);
				}
				else
					SheetManager.execute
					(
						{
							visible:	mode !== 'preview' ? [ '.modulesSheet', '.definitionsSheet', '.profileSheet' ]	: [ '.profileSheet', '.previewSheet' ],
							invisible:	mode !== 'preview' ? [ '.previewSheet' ]										: [ ],
							minimize:	mode !== 'preview' ? [ '.explorerSheet' ]										: [ '.explorerSheet', '.modulesSheet', '.definitionsSheet' ],

						}
					);
			},
			//#endregion
			//#region _applicationPropertiesUpdated
			_applicationPropertiesUpdated:		function()
			{
				let widget				= <Widget>this;
				let element				= widget.element;
				let options				= widget.options;
				let application			= widget.pageState.application;
				let module				= widget.module;

				if(!(module instanceof Modules.FlowModule))
				{
					let assemblyButtonset	= element.find('.assemblyButtonset');
					let languageButtonsetL	= element.find('.languageButtonsetL');
					let languageButtonsetR	= element.find('.languageButtonsetR');
					let current				= _.map(languageButtonsetL.children('input[type=radio]'), (b) => $(b).attr('value'));
					let deleted				= _.difference(current, application.Languages);
					let inserted			= _.difference(application.Languages, current);
					let propsChanged		= false;

					_.each
					(	deleted,
						function(lang)
						{
							propsChanged	= true;

							languageButtonsetL.find(`input[value="${lang}"]`).next().remove().end().remove();
							languageButtonsetR.find(`input[value="${lang}"]`).next().remove().end().remove();

							if(application instanceof Applications.SpeechApplication)
							{
								if(module instanceof Modules.VoiceModule)
								{
									delete	module.VoiceTalents[lang];
								}
							}

							assemblyButtonset.children('input[type=radio]').each
							(	function()
								{
									element.find(`.assembly.${$(this).attr('value')}[lang="${lang}"]`).remove();
								}
							);
						}
					);

					_.each
					(	inserted,
						function(lang)
						{
							propsChanged	= true;

							languageButtonsetL.append(widget._createLanguageButton(languageButtonsetL.prop('id'), lang));
							languageButtonsetR.append(widget._createLanguageButton(languageButtonsetR.prop('id'), lang));

							assemblyButtonset.children('input[type=radio]').each
							(	function()
								{
									if (module instanceof Modules.EmailModule)
									{
										let	division	= $(this).attr('value');
										if (division !== 'email')
											return;
										let assembly = $('<div>')
											.emailAssembly
											(
												{
													pageState:	widget.pageState.proxy,
													module:		module,
													priority:	options.priority,
													division:	division
												}
											)
											.addClass(division)
											.attr('lang', lang)
											.hide();

										element.find('.contents').append(assembly);

										assembly.emailAssembly('setValue', '<div>Add content here.</div>');
									}
									else if($(this).attr('multilingual') === 'true')
									{
										let	division	= $(this).attr('value');

										element.find('.contents')
										.append
										(	$('<div>')
											.componentAssembly
											(
												{
													pageState:	widget.pageState.proxy,
													module:		_.constant(module),
													priority:	options.priority,
													division:	division
												}
											)
											.addClass(division)
											.attr('lang', lang)
											.hide()
											.val([])
										)
										;
									}
								}
							);
						}
					);

					if(application instanceof Applications.SpeechApplication)
					{
						if(module instanceof Modules.VoiceModule)
						{
							_.each
							(	application.Languages,
								function(lang)
								{
									let vts	= _.filter(application.VoiceTalents, (v) => VoiceTalents.get(v).Language === lang);

									if(!(lang in module.VoiceTalents) || !(vts.includes(module.VoiceTalents[lang])))
									{
										if(vts.length === 1)
											module.VoiceTalents[lang]	= vts[0];
										else
											delete module.VoiceTalents[lang];
										propsChanged	= true;
									}
									else if (vts.length !== _.keys(module.VoiceTalents).length)
										propsChanged = true;
								}
							);

							let splitButtonset = element.find('.ui-buttonset.splitButtonset');
							splitButtonset.buttonset('option', 'disabled', application.Languages.length <= 1);
							if (application.Languages.length <= 1)
								splitButtonset.find('.ui-state-active').removeClass('ui-state-active');

						}
					}

					languageButtonsetL.buttonset('refresh');
					languageButtonsetR.buttonset('refresh');


					if(propsChanged)
					{
						if(element.hasClass('active'))
						{
							if(languageButtonsetL.is(':visible') && languageButtonsetL.find('input[type=radio]:checked').length === 0)
								languageButtonsetL.find('input[type=radio]').first().trigger('click');
							if(languageButtonsetR.is(':visible') && languageButtonsetR.find('input[type=radio]:checked').length === 0)
								languageButtonsetR.find('input[type=radio]').first().trigger('click');
						}
						else
						{
							assemblyButtonset.find('input[type=radio][value=propertiesAssembly]').trigger('click');
						}

						element.find('.propertiesAssembly').propertiesAssembly('setValue', module);
						widget._setOption('dirty', true);
						widget.pageState.page.applicationPage('openModule', module.ModuleId);
					}
				}
			},
			//#endregion
			//#region _createLanguageButton
			_createLanguageButton:				function(name, lang)
			{
				let widget				= <Widget>this;
				let element				= widget.element;
				let id					= $.uniqueId();

		return	$('<input type="radio">')
				.addClass('languageSelector')
				.prop('id',		id)
				.attr('name',	name)
				.attr('value',	lang)
				.on
				(	'click',
					function(event)
					{
						event.stopPropagation();

						let assemblyButtonset	= element.find('.assemblyButtonset');
						let languageButtonsetL	= element.find('.languageButtonsetL');
						let languageButtonsetR	= element.find('.languageButtonsetR');
						let lLang				= languageButtonsetL.find('input:checked').val();
						let rLang				= widget.split === 'single' ? lLang : languageButtonsetR.find('input:checked').val();
						let divisionName		= assemblyButtonset.find('input:checked').val();

						element.find(`.assembly:not(.${divisionName}[lang=${lLang}])`).removeClass('left').removeClass('right').css('display', 'none').assembly('deactivate');
						element.find(`.assembly.${divisionName}[lang=${lLang}]`).removeClass('right').addClass('left').css('display', 'flex').assembly('activate');
						if(rLang !== lLang)
						{
							element.find(`.assembly.${divisionName}[lang=${rLang}]`)
								.addClass('right').removeClass('left').css('display', 'flex')
								.assembly('activate');
						}
						widget._renderToolbar();
					}
				)
				.add
				(	$('<label>')
					.attr('for',	id)
					.text(lang === '*' ? 'All Languages' : Languages.get(lang).Name)
				)
				;
			},
			//#endregion
			//#region _createTranslateButtons
			/**
			 * Creates an array of Tools.Buttons specific to the Translate ribbon.
			 * It reflects the available languages, except for English, as each
			 * button establishes a translation from English to the other language.
			 */
			_createTranslateButtons: function(): Tools.Button[]
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let languages = widget.pageState.application.Languages;
				let buttons = <Tools.Button[]>[];
				for (let i = 0; i < languages.length; i++)
					if (languages[i] !== 'en')
					{
						let code = languages[i];
						let label = Languages.get(code).Name;
						buttons.push(
							new Tools.Button
							(
								{
									label: label,
									onClick: () =>
									{
										widget.pageState.lockedToLanguageCode = code; // will trigger event that fires _setLanguageLock
									},
									enabled: true,
									title:	`Translate to ${label}`
								}
							)
						);
					}
				buttons.push(
					new Tools.Button
					(
						{
							label: 'Off',
							onClick: () =>
							{
								widget.pageState.lockedToLanguageCode = null;	// will trigger event that fires _clearLanguageLock
							},
							enabled: () =>
							{
								return widget.pageState.lockedToLanguageCode !== null;
							}
						}
					)
				);

				return buttons;
			},

			//#endregion
			//#region override(pane) activate
			activate:					function(activateOptions)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.pageState.fire('MODULE:activated', element);

				element.find('.ui-buttonset').buttonset('refresh');

				let	assemblyButtonset	= element.find('.ui-buttonset.assemblyButtonset');
				let languageButtonsetL	= element.find('.languageButtonsetL');
				let languageButtonsetR	= element.find('.languageButtonsetR');
				let splitButtonset		= element.find('.ui-buttonset.splitButtonset');

				if(activateOptions)
				{
					if(activateOptions.assembly)
					{
						if(assemblyButtonset.length)
							assemblyButtonset.find('input[value=' + activateOptions.assembly + ']').trigger('click');
					}

					if(activateOptions.split)
					{
						if(splitButtonset.length)
							splitButtonset.find('input[value=' + activateOptions.split + ']').trigger('click');
					}

					if(activateOptions.language)
					{
						if(languageButtonsetL.length)
							languageButtonsetL.find('input[value=' + activateOptions.language + ']').trigger('click');
						if(languageButtonsetR.length)
							languageButtonsetR.find('input[value=' + activateOptions.language + ']').trigger('click');
					}
				}
				else
				{
					element.find('.assembly.left').assembly('activate');
					if(splitButtonset.length && widget.pageState.application.Languages.length <= 1)
						splitButtonset.buttonset('option', 'disabled', true).find('.ui-state-active').removeClass('ui-state-active');
				}
				languageButtonsetL.children('.ui-button.ui-state-active').show();	// in case opened while languagelocked is enabled

				widget.toolbar();
				$('.undoFocus').removeClass('undoFocus');
				if (widget.pageState.isEditable)
					element.addClass('undoFocus');

				widget._manageSheets();
			},
			//#endregion
			//#region override(pane) deactivate
			deactivate:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				element.removeClass('.undoFocus');

				widget._super();
				widget.pageState.fire('MODULE:deactivated', element);

				element.find('.assembly.active').assembly('deactivate');
			},
			//#endregion
			//#region override(pane) canSave
			/**
			 *	@description			Add the check for the module being fully loaded to the base
			 */
			canSave:					function()
			{
				let widget	= <Widget>this;

				return widget.moduleLoaded && widget._super();
			},
			//#endregion
			//#region override(pane) showElement
			/**
			 *	@description			Show an element if it is hidden
			 */
			showElement:	function(target)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let assembly	= target.closest('.assembly');

				if(!assembly.hasClass('active'))
				{
					let languageButtonsetL	= element.find('.strip .left  .language .ui-buttonset');
					let languageButtonsetR	= element.find('.strip .right .language .ui-buttonset');
					let assemblyButtonset	= element.find('.strip .selector       .ui-buttonset');
					let lang				= assembly.attr('lang');

					assemblyButtonset.find('input').each(function() { if(assembly.hasClass($(this).val())) $(this).prop('checked', true).trigger('click'); });
					assemblyButtonset.buttonset('refresh');

					if(lang)
					{
						languageButtonsetL.find('input[value=' + lang + ']').prop('checked', true).trigger('click');
						languageButtonsetL.buttonset('option', 'disabled', false).buttonset('refresh');
					}
					else
					{
						languageButtonsetL.buttonset('option', 'disabled', true);
						languageButtonsetR.buttonset('option', 'disabled', true);
					}
				}
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function(format)
			{
				let widget	= <Widget>this;
				let name	= widget.module.Name;

				switch (format)
				{
					case 'middle':
						return 'Module "' + name + '"';
					case 'full':
						return 'Module "' + name + '" of ' + widget.pageState.application.Name;
					default:
						return name;
				}
			},
			//#endregion
			//#region overrive(pane) setValue
			setValue:			function(module: Modules.Module)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let application		= widget.pageState.application;

				return $.Deferred<void>(function(defer)
				{
					let moduleFn			= _.constant(module);
					let assemblyButtonset	= $('<div class="assemblyButtonset">').uniqueId();
					let languageButtonsetL	= $('<div class="languageButtonsetL">').uniqueId();
					let languageButtonsetR	= $('<div class="languageButtonsetR">').uniqueId();
					let splitButtonset		= $('<div class="splitButtonset">').uniqueId();
					let displayButtonset	= $('<div class="displayButtonset">').uniqueId();
					let assemblyPromises	= new Array<JQueryPromise<any>>();

					widget.module			= module;
					widget.moduleLoaded		= false;
					widget.lastSave			= $.extend({}, module);
					widget.split			= 'single';

					widget._setOption('title', module.Name);

					element.find('.contents').empty();

					element.attr('type', module.$type.toSmallCase()).attr('key', module.ModuleId);

					element.children('.strip').children('.left, .right').empty();

					//#region Build the assembly buttons
					let assemblyButtons		= [];

					//#region Properties
					assemblyButtons.push( { division: 'propertiesAssembly', title: 'Properties', multilingual: false, displayModes: false } );

					element.find('.contents')
					.append
					(	$('<div>').propertiesAssembly( { pageState: widget.pageState.proxy } )
						.val(module)
					);
					//#endregion
					//#region Component Modules
					if(module instanceof Modules.ComponentModule)
					{
						let division	= 'main';

						assemblyButtons.push( { division: division, title: 'Content', 'multilingual': module.multilingual, displayModes: true } );

						for(let i = 0; i < application.Languages.length; ++i)
						{
							let lang		= application.Languages[i];
							let assembly	= $('<div>')
							.componentAssembly
							(
								{
									pageState:	widget.pageState.proxy,
									module:		moduleFn,
									priority:	options.priority,
									division:	division
								}
							)
							.addClass(division)
							.attr('lang', lang);

							element.find('.contents').append(assembly);
							assemblyPromises.push(assembly.componentAssembly('setValue', module.Components[lang]));
						}
					}
					//#endregion
					//#region Flow Module
					if(module instanceof Modules.FlowModule)
					{
						let division		= 'main';
						let assembly		= $('<div>')
						.componentAssembly
						(
							{
								pageState:	widget.pageState.proxy,
								module:		moduleFn,
								priority:	options.priority,
								division:	division
							}
						)
						.addClass(division);

						assemblyButtons.push( { division: division, title: 'Flow', 'multilingual': module.multilingual, displayModes: true } );
						element.find('.contents').append(assembly);
						assemblyPromises.push(assembly.componentAssembly('setValue', module.Components));
					}
					//#endregion
					//#region Inbound module
					if(module instanceof Modules.InboundModule)
					{
						let division	= 'endOfCampaignMessage';

						assemblyButtons.push( { division: division, title: 'End of Campaign Message', 'multilingual': module.multilingual, displayModes: true } );

						for(let i = 0; i < application.Languages.length; ++i)
						{
							let lang		= application.Languages[i];
							let assembly	= $('<div>')
							.componentAssembly
							(
								{
									pageState:	widget.pageState.proxy,
									module:		moduleFn,
									priority:	options.priority,
									division:	division
								}
							)
							.addClass(division)
							.attr('lang', lang);

							element.find('.contents').append(assembly);
							assemblyPromises.push(assembly.componentAssembly('setValue', module.EndOfCampaignMessage[lang]));
						}
					}
					//#endregion
					//#region Outbound module
					if(module instanceof Modules.OutboundModule)
					{
						let division	= 'answeringMachine';

						assemblyButtons.push( { division: division, title: 'Answering Machine', multilingual: module.multilingual, displayModes: true } );

						for(let i = 0; i < application.Languages.length; ++i)
						{
							let lang		= application.Languages[i];
							let assembly	= $('<div>')
							.componentAssembly
							(
								{
									pageState:	widget.pageState.proxy,
									module:		moduleFn,
									priority:	options.priority,
									division:	division
								}
							)
							.addClass(division)
							.attr('lang', lang);

							element.find('.contents').append(assembly);
							module.fixAnsweringMachine.call(module, lang);
							assemblyPromises.push(assembly.componentAssembly('setValue', module.AnsweringMachine[lang]));
						}
					}
					//#endregion
					//#region Email module
					if(module instanceof Modules.EmailModule)
					{
						let division	= 'email';

						assemblyButtons.push( { division: division, title: 'Email', 'multilingual': module.multilingual, displayModes: false } );

						for(let i = 0; i < application.Languages.length; ++i)
						{
							let lang		= application.Languages[i];
							let assembly	= $('<div>')
							.emailAssembly
							(
								{
									pageState:	widget.pageState.proxy,
									module:		moduleFn,
									division:	division
								}
							)
							.addClass(division)
							.attr('lang', lang);

							element.find('.contents').append(assembly);
							assemblyPromises.push(assembly.emailAssembly('setValue', module.HtmlContent[lang]));
						}
					}
					//#endregion
					//#region Populate assembly buttons
					_.each
					(	assemblyButtons,
						function(assemblyButton)
						{
							let input	= $('<input type="radio">')
							.uniqueId()
							.attr('name',			assemblyButtonset.prop('id'))
							.attr('value',			assemblyButton.division)
							.attr('multilingual',	assemblyButton.multilingual.toString())
							//#region on click
							.on
							(	'click',
								function(event)
								{
									event.stopPropagation();

									if(assemblyButton.multilingual)
									{
										let languages	= module.multilingual ? application.Languages : [ '*' ];
										let firstLanguage	= application.DefaultLanguage || languages[0];
										let secondLanguage	= _.find(languages, (lang) => lang !== firstLanguage) || firstLanguage;

										if(languageButtonsetL.show().buttonset('option', 'disabled'))
										{
											languageButtonsetL.find(`input[value=${firstLanguage}]`).prop('checked', 'true');
											languageButtonsetL.buttonset('refresh').buttonset('option', 'disabled', false);
										}

										if(languageButtonsetR.css('display', 'inline-block').buttonset('option', 'disabled'))
										{
											languageButtonsetR.find(`input[value=${secondLanguage}]`).prop('checked', 'true');
											languageButtonsetR.buttonset('refresh').buttonset('option', 'disabled', false);
										}

										languageButtonsetL.find('input:checked').trigger('click');

										if(languages.length > 1)
										{
											if(splitButtonset.buttonset('option', 'disabled'))
											{
												splitButtonset.find(`input[value=${widget.split}]`).prop('checked', 'true');
												splitButtonset.buttonset('refresh').buttonset('option', 'disabled', false);
											}
										}
										else
										{
											splitButtonset.find(`input[value=single]`).prop('checked', 'true');
											splitButtonset.buttonset('refresh');
											splitButtonset.buttonset('option', 'disabled', true).find('.ui-state-active').removeClass('ui-state-active');
										}
									}
									else
									{
										languageButtonsetL.buttonset	('option', 'disabled', true).hide().find('.ui-state-active').removeClass('ui-state-active');
										languageButtonsetR.buttonset	('option', 'disabled', true).css('display', 'none').find('.ui-state-active').removeClass('ui-state-active');
										splitButtonset.buttonset('refresh');
										splitButtonset.buttonset		('option', 'disabled', true).show().find('.ui-state-active').removeClass('ui-state-active');

										element.find(`.assembly:not(.${$(this).val()})`).removeClass('left').removeClass('right').css('display', 'none').assembly('deactivate');
										element.find(`.assembly.${$(this).val()}`).addClass('left').removeClass('right').css('display', 'flex').assembly('activate');
									}

									if(assemblyButton.displayModes)
									{
										if(displayButtonset.buttonset('option', 'disabled'))
										{
											displayButtonset.find(`input[value=${widget.display}]`).prop('checked', 'true');
											displayButtonset.buttonset('refresh').buttonset('option', 'disabled', false);
										}
									}
									else
										displayButtonset.buttonset		('option', 'disabled', true).find('.ui-state-active').removeClass('ui-state-active');


									widget._renderToolbar();
								}
							);
							//#endregion

							assemblyButtonset
							.append(input)
							.append( $('<label>').attr('for', input.prop('id')).text(assemblyButton.title) );
						}
					);
					//#endregion
					//#region Add to the strip
					element.children('.strip').children('.left').append
					(
						$('<div class="selector">')
						.append(assemblyButtonset.buttonset())
					);
					//#endregion
					//#endregion
					//#region Build the languages buttons
					let languages	= module.multilingual ? application.Languages : [ '*' ];
					for(let i = 0; i < languages.length; ++i)
					{
						let lang	= languages[i];

						languageButtonsetL.append(widget._createLanguageButton(languageButtonsetL.prop('id'), lang));
						languageButtonsetR.append(widget._createLanguageButton(languageButtonsetR.prop('id'), lang));
					}
					//#endregion
					//#region Add to the strip
					element.children('.strip').children('.left')
					.append
					(	$('<div class="language">')
						.append(languageButtonsetL.buttonset().buttonset('option', 'disabled', true))
					);

					element.children('.strip').children('.right')
					.append
					(	$('<div class="language">')
						.append(languageButtonsetR.buttonset().buttonset('option', 'disabled', true)).css('visibility', widget.split === 'double' ? 'visible' : 'hidden')
					);
					//#endregion
					//#endregion
					//#region Build the display buttons
					let dbID1				= $.uniqueId();
					let dbID2				= $.uniqueId();

					//#region create buttons
					displayButtonset
					.append
					(	$('<input type="radio">')
						.prop('id',			dbID1)
						.prop('checked',	true)
						.attr('name',		displayButtonset.prop('id'))
						.attr('value',		'text')
						.on
						(	'click',
							function()
							{
								element.find('.assembly').removeClass('flowchart');
								widget.display	= 'text';
							}
						)
					)
					.append
					(	$('<label>')
						.attr('for',	dbID1)
						.append( $('<span class="ui-icon eliza-icon-text" title="Text mode">') )
					)
					.append
					(	$('<input type="radio">')
						.prop('id',			dbID2)
						.prop('checked',	false)
						.attr('name',		displayButtonset.prop('id'))
						.attr('value',		'flowchart')
						.on
						(	'click',
							function()
							{
								element.find('.assembly').addClass('flowchart');
								widget.display	= 'flowchart';
							}
						)
					)
					.append
					(	$('<label>')
						.attr('for',	dbID2)
						.append( $('<span class="ui-icon eliza-icon-flow" title="Flowchart mode">') )
					)
					.buttonset()
					;
					//#endregion
					//#region add to strip
					element.children('.strip').children('.right')
					.append
					(	$('<div class="displayMode">')
						.append( displayButtonset )
					)
					;
					//#endregion
					//#endregion
					//#region Build the split buttons
					//#region onSplitClick
					let onSplitClick			= function(event: JQueryEventObject)
					{
						event.stopPropagation();

						if($(this).val() === 'double')
						{
							if(widget.split === 'single')
							{
								let lLang			= languageButtonsetL.find('input:checked').val();
								let rLang			= _.find(application.Languages, function(lang) { return lang !== lLang; });

								languageButtonsetR.find(`input[value=${rLang}]`).prop('checked', true);
								languageButtonsetR.buttonset('refresh');

								widget.split	= 'double';
								element.find('.right .language').css('visibility', 'visible');
								languageButtonsetL.find('input:checked').trigger('click');
							}
						}
						else
						if(widget.split === 'double')
						{
							widget.split	= 'single';
							element.find('.right .language').css('visibility', 'hidden');
							languageButtonsetL.find('input:checked').trigger('click');
						}
					};
					//#endregion
					//#region Button 1
					let button1	= $('<input type="radio">')
					.uniqueId()
					.addClass('languageSplitter')
					.attr('name',		splitButtonset.prop('id'))
					.attr('value',		'single')
					.on('click',		onSplitClick)
					.prop('checked',	widget.split === 'single');

					splitButtonset
					.append(button1)
					.append
					(
						$('<label>').attr('for', button1.prop('id'))
						.append( $('<span class="ui-icon eliza-icon-pane-single" title="Show one language">') )
					);
					//#endregion
					//#region Button 2
					let button2	= $('<input type="radio">')
					.uniqueId()
					.addClass('languageSplitter')
					.attr('name',		splitButtonset.prop('id'))
					.attr('value',		'double')
					.on('click',		onSplitClick)
					.prop('checked',	widget.split === 'double');

					splitButtonset
					.append(button2)
					.append
					(
						$('<label>').attr('for', button2.prop('id'))
						.append( $('<span class="ui-icon eliza-icon-pane-double" title="Show two languages">') )
					);
					//#endregion
					//#region add to the strip
					element.children('.strip').children('.right')
						.append
						($('<div class="split">')
							.append($('<div>').append(splitButtonset.buttonset({ disabled: languages.length <= 1 })))
						);


					if(languages.length <= 1)
						splitButtonset.find('.ui-state-active').removeClass('ui-state-active');
					//#endregion
					//#endregion
					//#region Simulate a click on the initial buttons
					let initial	 = (options.openProperties || element.find('.propertiesAssembly [errorID]').length) ? 0 : 1;
					assemblyButtonset.find('input').eq(initial).prop('checked', true).trigger('click');
					if(initial > 0)
					{
						let	display	= (module instanceof Modules.FlowModule) ? 'flowchart' : 'text';
						displayButtonset.find(`input[value=${display}]`).prop('checked', true).trigger('click');
					}
					//#endregion

					//#region wait for all assemblies to be loaded
					$.whenAll(assemblyPromises)
					.done
					(	function()
						{
							//#region activate the inital assembly
							Delay	//We have to wait for the browser UI to update, so all element are updated
							(	function()
								{
									widget._setOption('openProperties', false);
									widget.moduleLoaded	= true;
									widget._renderToolbar();

									defer.resolve();
								}
							);
							//#endregion
						}
					);
					//#endregion
				}).promise();
			},
			//#endregion
			//#region override(pane) getValue
			getValue:			function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let module		= element.find('.propertiesAssembly').propertiesAssembly('getValue');

				if(module instanceof Modules.FlowModule)
				{
					module.Components = element.find('.componentAssembly.main').val();
				}
				else
				if(module instanceof Modules.InboundModule)
				{
					module.Components			= {};
					module.EndOfCampaignMessage	= {};

					element.find('.componentAssembly.main').each( function() { module.Components[$(this).attr('lang')] = $(this).val(); } );
					element.find('.componentAssembly.endOfCampaignMessage').each( function() { module.EndOfCampaignMessage[$(this).attr('lang')] = $(this).val(); } );
				}
				else
				if(module instanceof Modules.OutboundModule)
				{
					module.Components			= {};
					module.AnsweringMachine		= {};

					element.find('.componentAssembly.main').each( function() { module.Components[$(this).attr('lang')] = $(this).val(); } );
					element.find('.componentAssembly.answeringMachine').each( function() { module.AnsweringMachine[$(this).attr('lang')] = $(this).val(); } );
				}
				else
				if(module instanceof Modules.SpeechModule)
				{
					module.Components			= {};

					element.find('.componentAssembly.main').each( function() { module.Components[$(this).attr('lang')] = $(this).val(); } );
				}
				else
				if(module instanceof Modules.SmsModule)
				{
					module.Components			= {};

					element.find('.componentAssembly.main').each( function() { module.Components[$(this).attr('lang')] = $(this).val(); } );
				}
				else
				if(module instanceof Modules.EmailModule)
				{
					module.HtmlContent	= {};

					element.find('.assembly.email').each( function() { module.HtmlContent[$(this).attr('lang')] = $(this).val(); } );
				}

				return module;
			},
			//#endregion
			//#region saveModule
			saveModule:				function()
			{
				let widget			= this;
				widget._setOption('dirty', false);
				return widget.lastSave = widget.getValue();
			},
			//#endregionassemblies
			assemblies:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.find('.componentAssembly');
			},
			//#endregion
			//#region _setLanguageLock
			/**
			 * Sets up the module's UI to have two languages visible,
			 * with the 'english' one locked from editing and the other, from the code,
			 * allowing editing.
			 * Currently limited to all VoiceModules.
			 * @param code 
			 */
			_setLanguageLock:		function(code: string): void
			{
				let widget	= <Widget>this;
				let element = widget.element;
				if (widget.module instanceof Modules.VoiceModule)
				{
					element.find('.languageButtonsetL .ui-button').show();
					element.find('.languageButtonsetR .ui-button').show();

					element.find('.strip .left .languageSelector[value=en]').click();	// set english before splitter to avoid losing splitter when updating the right languageSelector
					element.find('.strip .languageSplitter[value=double]').click();
					let toActivate = element.find(`.strip .right .languageSelector[value=${code}]`);
					toActivate.prop('checked', true).button('refresh');
					toActivate.click();
				// hide non-active buttons on both sides.
					element.find('.languageButtonsetL .ui-button:not(.ui-state-active)').hide();
					element.find('.languageButtonsetR .ui-button:not(.ui-state-active)').hide();
					element.find('.languageButtonsetL').buttonset('disable');
					element.find('.languageButtonsetR').buttonset('disable');
					element.find('.split').hide();


					let left = element.find('.contents .componentAssembly.left');
					left.addClass('languageLocked');	// used by _checkIsEditable of modulecomponents
					left.find('.moduleComponent').moduleComponent('demandCheckIsEditable', true);
					left.find('.inserter').inserter('option', 'readonly', true);
					widget.abandonUndo();
				}
			},
			//#endregion
			//#region _clearLanguageLock
			/**
			 * Removes the two language editing UI.
			 * Unlocks the 'english' area, allowing editing again.
			 * Currently limited to all VoiceModules.
			 */
			_clearLanguageLock:		function()
			{
				let widget	= <Widget>this;
				let element = widget.element;
				if (widget.module instanceof Modules.VoiceModule)
				{
					element.find('.strip .languageSplitter[value=single]').click();

				// restore non-active buttons on both sides.
					element.find('.languageButtonsetL .ui-button').show();
					element.find('.languageButtonsetR .ui-button').show();
					element.find('.languageButtonsetL').buttonset('enable');
					element.find('.languageButtonsetR').buttonset('enable');
					element.find('.split').show();

					let left = element.find('.contents .componentAssembly.left');
					left.removeClass('languageLocked');
					left.find('.moduleComponent').moduleComponent('demandCheckIsEditable', false);
					left.find('.inserter').inserter('option', 'readonly', false);
				}
				
			}
			//#endregion
			
		}
	);
}

interface JQueryElizaNamespace
{
	modulePane: JQueryUI.Widget;
}

interface JQuery
{
	modulePane:
	{
		// Inherited from pane
		():																JQuery;
		(options: Widget.Pane.Options):									JQuery;
		(method: 'close'):												JQueryPromise<void>;
		(method: 'canSave'):											boolean;
		(method: 'save'):												JQueryPromise<void>;
		(method: 'open'):												JQuery;
		(method: 'activate'):											JQuery;
		(method: 'deactivate'):											JQuery;
		(method: 'refresh'):											JQuery;
		(method: 'showElement'):										JQuery;
		(method: 'friendlyName',	format?: string):					string;
		(method: 'title'):												JQuery;
		(method: 'toolbar'):											JQuery;
		(method: 'origin',			page?: JQuery):						JQuery;

		(method: 'mode',			newMode: string):					JQuery;
		(method: 'saveModule'):											Modules.Module;
		(method: 'setValue',		module: Modules.Module):			JQueryPromise<any>;
		(method: 'getValue'):											Modules.Module;

		(...args: any[]):												any;
	}
}
