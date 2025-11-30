namespace ModulePasteResolver
{
	class Wizard
	{
		constructor(title: string)
		{
			this.title		= title;
			this.form		= { columnWidth: 580, rows: [], errorIndicator: 'image', labelWidth: 0, };
			this.ok			= true;
			this.process	= [];
		}

		public		ok:				boolean;

		public		title:			string;
		public		form:			UI.Form.UIForm;
		public		process:		Array<(pane: JQuery) => void>;

		public		addRow(...rows: UI.Form.UIRow[]): void
		{
			_.each(rows, (row) => this.form.rows.push(row));
		}

		public		hasContent(): boolean
		{
			return this.form.rows.length > 0;
		}

		public		addProcess(process: (pane: JQuery) => void): void
		{
			this.process.push(process);
		}
	}

	interface	ModuleInformation
	{
		moduleID:						number;
		name:							string;
		override:						boolean;
	}

	class MPR
	{
		constructor(pageState: PageStateProxy, modules: Array<Modules.Module>, clipApplication: Applications.Application, hostname: string, message?: string)
		{
			this.pageState				= pageState;
			this.application			= pageState.application;
			this.clipModules			= modules;
			this.moduleInformation		= _.fromPairs(_.map(modules, (module) => [ module.ModuleId, { moduleID: module.ModuleId, name: module.Name, override: false } ]));
			this.clipApplication		= clipApplication;
			this.addDefinitions			= {};
			this.renamedDefinitions		= {};
			this.addLabels				= {};
			this.renamedLabels			= {};
			this.addLanguages			= [];
			this.addVoiceTalents		= [];
			this.unbind					= hostname !== location.hostname;
			this.replaceModule			= false;
			this.unresolvedGoTos		= [];
			this.okID					= $.uniqueId();
			this.cancelID				= $.uniqueId();
			this.wizardDialog			= null;
			this.message				= message;
		}

		private		pageState:				PageStateProxy;
		private		application:			Applications.Application;
		private		applicationType:		string;
		private		clipModules:			Array<Modules.Module>;
		private		moduleInformation:		NumberDictionary<ModuleInformation>;
		private		clipApplication:		Applications.Application;
		private		addDefinitions:			StringDictionary<Definitions.Definition>;
		private		renamedDefinitions:		StringDictionary<string>;
		private		addLabels:				StringDictionary<string>;
		private		renamedLabels:			StringDictionary<string>;
		private		addLanguages:			Array<string>;
		private		addVoiceTalents:		Array<string>;
		private		unbind:					boolean;
		private		replaceModule:			boolean;
		private		unresolvedGoTos:		Array<string>;
		private		okID:					string;
		private		cancelID:				string;
		private		wizardDialog:			JQuery;
		private		message:				string;

		//#region resolve
		public		resolve(): JQueryPromise<Array<Modules.Module>>
		{
			let mpr	= this;

			if(!mpr.wizardDialog)
			{
				mpr.wizardDialog = $('<div class="wizard">')
				.attr('title', `Paste ${'Module'.quantity(mpr.clipModules.length)}`)
				.dialog
				(
					{
						modal:			true,
						width:			624,
						height:			696,
						dialogClass:	'no-close modulePasteResolver',
						buttons:
						[
							{
								id:			this.cancelID,
								icons:		{ primary: 'ui-icon-close' },
								showText:	false,
								click:		$.noop
							},
							{
								id:			this.okID,
								icons:		{ primary: 'ui-icon-arrowthick-1-e' },
								showText:	false,
								click:		$.noop
							},
						],
						beforeClose:	function(event)
						{
							if(event.keyCode === $.ui.keyCode.ESCAPE)
							{
								event.preventDefault();
								$(`#${this.cancelID}`).trigger('click');
							}
						}
					}
				);
			}

			return $.Deferred<Array<Modules.Module>>(function(defer)
			{
				defer.always
				(	function()
					{
						if(mpr.wizardDialog)
						{
							mpr.wizardDialog.dialog('close').remove();
							mpr.wizardDialog	= null;
						}
					}
				);

				//#region check clipboard contents
				mpr.checkClipboardContents()
				.done
				(	function(wizard)
					{
						//#region display the wizard
						mpr.displayWizard(wizard)
						.done
						(	function()
							{
								//#region check languages
								mpr.displayWizard(mpr.checkLanguages())
								.done
								(	function()
									{
										//#region check voice talents
										mpr.displayWizard(mpr.checkVoiceTalents())
										.done
										(	function()
											{
												//#region resolve modules
												mpr.displayWizard(mpr.resolveModules(), true)
												.done
												(	function()
													{
														//#region update application properties
														mpr.updateApplicationProperties()
														.done
														(	function()
															{
																//#region importModule
																mpr.importModule()
																.done
																(	function()
																	{
																		//#region update the application's labels & definitions
																		_.each
																		(	mpr.addLabels,
																			function(id, label)
																			{
																				mpr.pageState.page.applicationPage('updateLabel', label, id, null);
																			}
																		);

																		_.each
																		(	mpr.addDefinitions,
																			function(definition)
																			{
																				mpr.pageState.page.applicationPage('updateDefinition', definition, null);
																			}
																		);

																		defer.resolve(mpr.clipModules);
																		//#endregion
																	}
																)
																.fail(defer.reject)
																;
																//#endregion
															}
														)
														.fail(defer.reject)
														;
														//#endregion
													}
												)
												.fail(defer.reject)
												;
												//#endregion
											}
										)
										.fail(defer.reject)
										;
										//#endregion
									}
								)
								.fail(defer.reject)
								;
								//#endregion
							}
						)
						.fail(defer.reject)
						;
						//#endregion
					}
				)
				.fail(defer.reject)
				;
				//#endregion
			}).promise();
		}
		//#endregion
		//#region displayWizard
		private		displayWizard(wizard: Wizard, lastPage = false): JQueryPromise<void>
		{
			let mpr	= this;

			return $.Deferred<void>(function(defer)
			{
				if(wizard.hasContent())
				{
					$(`#${mpr.okID}`).off('click');
					$(`#${mpr.cancelID}`).off('click');

					if(lastPage)
						$(`#${mpr.okID} .ui-button-icon-primary`).removeClass('ui-icon-arrowthick-1-e').addClass('ui-icon-check');

					if(wizard.ok)
					{
						$(`#${mpr.okID}`)
						.on
						(	'click',
							function()
							{
								_.each(wizard.process, (p) => p(mpr.wizardDialog));
								defer.resolve();
							}
						);
					}
					else
						$(`#${mpr.okID}`).addClass('ui-state-disabled');

					$(`#${mpr.cancelID}`)
					.on
					(	'click',
						function()
						{
							defer.reject();
						}
					);

					mpr.wizardDialog.empty().append(UI.Form.create(wizard.form));
				}
				else
					defer.resolve();
			}).promise();
		}
		//#endregion
		//#region checkClipboardContents
		private		checkClipboardContents(): JQueryPromise<Wizard>
		{
			let mpr		= this;
			let wizard	= new Wizard('Clipboard');
			let ok		= true;

			return $.Deferred<Wizard>(function(defer)
			{
				if(mpr.message)
				{
					wizard.addRow( { message: mpr.message, icon: 'warning' } );
					wizard.addRow( { message: String.nbsp });
				}

				$.whenAll
				(	_.map
					(	mpr.clipModules,
						function(module)
						{
							return $.Deferred<void>(function(innerDefer)
							{
								let accept	= false;

								if(mpr.application instanceof Applications.FlowApplication)
									accept	= accept || (module instanceof Modules.FlowModule);
								if(mpr.application instanceof Applications.SpeechApplication)
									accept	= accept || (module instanceof Modules.InboundModule) || (module instanceof Modules.OutboundModule) || (module instanceof Modules.SpeechModule);
								if(mpr.application instanceof Applications.SmsApplication)
									accept	= accept || (module instanceof Modules.SmsModule);
								if(mpr.application instanceof Applications.EmailApplication)
									accept	= accept || (module instanceof Modules.EmailModule);

								if(accept)
								{
									let name:		string	= null;
									let reference:	number	= null;

									if(module instanceof Modules.FlowModule)
									{
										name		= (mpr.application as Applications.FlowApplication).Flow.Name;
										reference	= (mpr.application as Applications.FlowApplication).Flow.Reference;
									}
									else
									if(module instanceof Modules.InboundModule)
									{
										name		= (mpr.application as Applications.SpeechApplication).Inbound.Name;
										reference	= (mpr.application as Applications.SpeechApplication).Inbound.Reference;
									}
									else
									if(module instanceof Modules.OutboundModule)
									{
										name		= (mpr.application as Applications.SpeechApplication).Outbound.Name;
										reference	= (mpr.application as Applications.SpeechApplication).Outbound.Reference;
									}

									if(reference)
									{
										wizard.addRow
										(
											{
												message:	`Module "${module.Name}", is ${module.legend().indefiniteArticle()} Module and will override "${name}".`,
												icon:		'warning'
											}
										);

										mpr.moduleInformation[module.ModuleId].moduleID	= reference;
										mpr.moduleInformation[module.ModuleId].override	= true;
										innerDefer.resolve();
									}
									else
									{
										wizard.addRow
										(
											{
												message:	`Module "${module.Name}", is ready for import.`,
												icon:		'information'
											}
										);

										Modules.Service.nextID()
										.done
										(	function(id)
											{
												mpr.moduleInformation[module.ModuleId].moduleID	= +id;

												innerDefer.resolve();
											}
										)
										.fail(innerDefer.reject)
										;
									}
								}
								else
								{
									wizard.addRow
									(
										{
											message:	`Module "${module.Name}" is ${module.legend().indefiniteArticle()} Module and can not be imported into ${mpr.application.legend().indefiniteArticle()} Application.`,
											icon:		'error'
										}
									);

									wizard.ok	= false;
									innerDefer.resolve();
								}
							}).promise();
						}
					)
				)
				.done(() => defer.resolve(wizard))
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region checkLanguages
		private		checkLanguages(): Wizard
		{
			let mpr					= this;
			let wizard				= new Wizard('Languages');
			let notInApplication	= new Array<string>();

			_.each
			(	mpr.clipModules,
				function(module)
				{
					if(module instanceof Modules.VoiceModule)
					{
						_.each
						(	 _.uniq
							(	_.concat
								(	_.keys(module.VoiceTalents),
									_.keys(module.Components),
									(module instanceof Modules.OutboundModule ? _.keys(module.AnsweringMachine)		: []),
									(module instanceof Modules.InboundModule  ? _.keys(module.EndOfCampaignMessage)	: [])
								)
							),
							function(lang)
							{
								if(!Languages.has(lang))
								{
									wizard.addRow
									(
										{
											message:	`The module "${module.Name}" uses language ${lang} which is not recognized, and can not be imported.`,
											icon:		'warning'
										}
									);

									delete module.VoiceTalents[lang];
									delete module.Components[lang];

									if(module instanceof Modules.OutboundModule)
										delete module.AnsweringMachine[lang];
									if(module instanceof Modules.InboundModule)
										delete module.EndOfCampaignMessage[lang];
								}
								else
								if(!_.find(mpr.application.Languages, (o) => o.toLowerCase() === lang.toLowerCase()))
								{
									wizard.addRow
									(
										{
											message:	`The module "${module.Name}" uses ${Languages.get(lang).Name} that is not configured in this application.`,
											icon:		'information'
										}
									);

									if(!notInApplication.includes(lang))
										notInApplication.push(lang);
								}
							}
						)
					}
					else if(module instanceof Modules.EmailModule)
					{
						for (let lang in module.HtmlContent)
						{
							if(!Languages.has(lang))
							{
								wizard.addRow
								(
									{
										message:	`The module "${module.Name}" uses language ${lang} which is not recognized, and can not be imported.`,
										icon:		'warning'
									}
								);

								delete module.HtmlContent[lang];
							}
							else
							if(!_.find(mpr.application.Languages, (o) => o.toLowerCase() === lang.toLowerCase()))
							{
								wizard.addRow
								(
									{
										message:	`The module "${module.Name}" uses ${Languages.get(lang).Name} that is not configured in this application.`,
										icon:		'information'
									}
								);

								if(!notInApplication.includes(lang))
									notInApplication.push(lang);
							}
						}

					}
				}
			);

			if(!_.isEmpty(notInApplication))
			{
				wizard.addRow
				(
					{
						message:	String.nbsp
					},
					{
						message:	`You can elect to add these ${'language'.quantity(notInApplication.length)} to the application, or not to import them.`
					},
					{
						columns:
						[
							$('<table class="languagesNotInApplication">')
							.append
							(	$('<thead>')
								.append
								(	$('<tr class="ui-widget-header">')
									.append
									(	$('<th>').text('Add'),
										$('<th>').text('Language')
									)
								),
								$('<tbody>')
								.append
								(	_.map
									(	notInApplication,
										(lang) => $('<tr>')
										.append
										(	$('<td>').append( $('<div name="language" class="yesno">').attr('lang', lang).onoffSwitch().val(false) ),
											$('<td>').attr('title', Languages.get(lang).Name).text(Languages.get(lang).Name)
										)
									)
								)
							)
						]
					}
				);

				wizard.addProcess
				(	function(pane)
					{
						pane.find('[name=language]').each
						(
							function()
							{
								let lang	= $(this).attr('lang');

								if($(this).val())
									mpr.addLanguages.push(lang);
								else
								{
									_.each
									(	mpr.clipModules,
										function(module)
										{
											if(module instanceof Modules.VoiceModule)
											{
												delete module.VoiceTalents[lang];
												delete module.Components[lang];

												if(module instanceof Modules.OutboundModule)
													delete module.AnsweringMachine[lang];
												if(module instanceof Modules.InboundModule)
													delete module.EndOfCampaignMessage[lang];
											}
										}
									);
								}
							}
						);
					}
				);
			}

			return wizard;
		}
		//#endregion
		//#region checkVoiceTalents
		private		checkVoiceTalents(): Wizard
		{
			let	mpr				= this;
			let wizard			= new Wizard('Voice Talents');
			let application		= mpr.application as Applications.SpeechApplication;
			let badVoiceTalents	= new Array<[ string, string ]>();

			_.each
			(	mpr.clipModules,
				function(module)
				{
					if(module instanceof Modules.VoiceModule)
					{
						_.each
						(	module.VoiceTalents,
							function(voiceTalent, lang)
							{
								if(VoiceTalents.has(voiceTalent))
								{
									if(!application.VoiceTalents.includes(voiceTalent))
									{
										wizard.addRow
										(
											{
												message:	`The module "${module.Name}" uses voice talent "${voiceTalent}", which is not configured in this application.`,
												icon:		'information'
											}
										);

										if(!_.find(badVoiceTalents, (v) => v[0] === voiceTalent))
											badVoiceTalents.push([ voiceTalent, lang ]);
									}
								}
								else
								{
									wizard.addRow
									(
										{
											message:	`The module "${module.Name}" uses voice talent "${voiceTalent}", which is not recognized.`,
											icon:		'information'
										}
									);

									if(!_.find(badVoiceTalents, (v) => v[0] === voiceTalent))
										badVoiceTalents.push([ voiceTalent, lang ]);
								}
							}
						);
					}
				}
			);

			if(badVoiceTalents.length)
			{
				wizard.addRow
				(
					{
						message:	String.nbsp
					},
					{
						message:	'You must specify how these voice talents will be imported:'
					},
					{
						columns:
						[
							$('<table class="voiceTalentsNotInApplication">')
							.append
							(	$('<thead>')
								.append
								(	$('<tr class="ui-widget-header">')
									.append
									(	$('<th>').text('Language'),
										$('<th>').text('Clipboard Voice Talent'),
										$('<th>').text('Import Voice Talent as')
									)
								),
								$('<tbody>')
								.append
								(	_.map
									(	badVoiceTalents,
										function(bvt)
										{
											let [voiceTalent, lang]	= bvt;
											let desc				= VoiceTalents.has(voiceTalent)
																	? `${VoiceTalents.get(voiceTalent).Name} (${Genders.get(VoiceTalents.get(voiceTalent).Gender).Name})`
																	: `${voiceTalent} (Unknown)`;

									return $('<tr>')
											.append
											(	$('<td>').attr('title', Languages.get(lang).Name).text(Languages.get(lang).Name),
												$('<td>').attr('title', desc).text(desc),
												$('<td>').append
												(	$('<select name=voiceTalent>').attr('lang', lang).attr('voiceTalent', voiceTalent)
													.append
													(	_.map
														(	(	VoiceTalents.has(voiceTalent)
															?	_.concat
																(	_.filter(application.VoiceTalents, (vt) => VoiceTalents.get(vt).Language === lang),
																	voiceTalent,
																	_.filter
																	(	_.keys(VoiceTalents.selectLanguage(lang)),
																		(vt) => !application.VoiceTalents.includes(vt) && vt !== voiceTalent
																	)
																)
															:	_.concat
																(	_.filter(application.VoiceTalents, (vt) => VoiceTalents.get(vt).Language === lang),
																	_.filter
																	(	_.keys(VoiceTalents.selectLanguage(lang)),
																		(vt) => !application.VoiceTalents.includes(vt)
																	)
																)
															),
															(vt: string) => $('<option>').attr('value', vt).text(`${vt} (${Genders.get(VoiceTalents.get(vt).Gender).Name})`)
														)
													)
												)
											)
										}
									)
								)
							)
						]
					}
				);
			}

			wizard.addProcess
			(	function(pane)
				{
					pane.find('[name=voiceTalent]').each
					(	function()
						{
							let	voiceTalent	= $(this).val();
							let priorTalent = $(this).attr('voiceTalent');
							let lang		= $(this).attr('lang');

							if(voiceTalent !== priorTalent)
							{
								_.each
								(	mpr.clipModules,
									function(module)
									{
										if(module instanceof Modules.VoiceModule)
										{
											if(module.VoiceTalents[lang] === priorTalent)
											{
												module.VoiceTalents[lang]	= voiceTalent;
												mpr.unbind					= true;
											}
										}
									}
								)
							}

							if(!application.VoiceTalents.includes(voiceTalent))
								mpr.addVoiceTalents.push(voiceTalent);
						}
					);
				}
			)

			return wizard;

		}
		//#endregion
		//#region resolveModules
		private		resolveModules() : Wizard
		{
			let mpr		= this;
			let wizard	= new Wizard('Modules');

			_.each
			(	mpr.clipModules,
				function(module)
				{
					//#region Check to see if the module name already exists
					let name		= module.Name;
					let count		= 1;

					for(;;)
					{
						let	mr	= mpr.application.getReferenceByName(name);
						if(mr)
							name	= `${module.Name} (${++count})`;
						else
							break;
					}

					if(name !== module.Name)
					{
						wizard.addRow
						(
							{
								message: `The module "${module.Name}" exists, imported module will be renamed to "${name}".`,
								icon: 'information'
							}
						);
						mpr.moduleInformation[module.ModuleId].name	= name;
						module.Name	= name;
					}
					//#endregion
					//#region Resolve all the components in this module
					if(module instanceof Modules.FlowModule)
					{
						mpr.resolveComponentsPass1(module.Components);
						mpr.resolveComponentsPass2(module.Components);
					}
					else
					if(module instanceof Modules.InboundModule)
					{
						mpr.resolveLanguageComponentsPass1(module.Components);
						mpr.resolveLanguageComponentsPass1(module.EndOfCampaignMessage);

						mpr.resolveLanguageComponentsPass2(module.Components);
						mpr.resolveLanguageComponentsPass2(module.EndOfCampaignMessage);
					}
					else
					if(module instanceof Modules.OutboundModule)
					{
						mpr.resolveLanguageComponentsPass1(module.Components);
						mpr.resolveLanguageComponentsPass1(module.AnsweringMachine);

						mpr.resolveLanguageComponentsPass2(module.Components);
						mpr.resolveLanguageComponentsPass2(module.AnsweringMachine);
					}
					else
					if(module instanceof Modules.SpeechModule)
					{
						mpr.resolveLanguageComponentsPass1(module.Components);
						mpr.resolveLanguageComponentsPass2(module.Components);
					}
					else
					if(module instanceof Modules.SmsModule)
					{
						mpr.resolveLanguageComponentsPass1(module.Components);
						mpr.resolveLanguageComponentsPass2(module.Components);
					}
					else
					if (module instanceof Modules.EmailModule)
					{
						for (let lang in module.HtmlContent)
							mpr.resolveHtmlContent(module.HtmlContent[lang]);
					}
					//#endregion
				}
			);

			//#region Notify about unbinding prompts
			if(mpr.unbind)
			{
				wizard.addRow( { message: 'All prompts will be unbound.', icon: 'warning' } );
			}
			//#endregion
			//#region Notify about unresolved GoTos
			if(mpr.unresolvedGoTos.length)
			{
				wizard.addRow
				(
					{
						message:	'The following Module Components had references to modules that could not be resolved:',
						icon:		'warning'
					},
					{
						columns:
						[
							$('<table class="unresolvedGoTos">')
							.append
							(	$('<thead>')
								.append( $('<tr class="ui-widget-header">').append($('<th>').text('Destination') )),
								$('<tbody>')
								.append( _.map(mpr.unresolvedGoTos, (g) => $('<tr>').append($('<td>').attr('title', g).text(g))))
							)
						]
					}
				)
			}
			//#endregion
			//#region Notify about added languages
			if(!_.isEmpty(mpr.addLanguages))
			{
				wizard.addRow
				(
					{ message: 'The following languages will be added to this application:', icon: 'warning' },
					{
						columns:
						[	$('<table class="addLanguages">')
							.append
							(	$('<thead>')
								.append
								(	$('<tr class="ui-widget-header">')
									.append
									(	$('<th>').text('Language'),
										$('<th>').text('Code')
									)
								),
								$('<tbody>')
								.append
								(	_.map
									(	mpr.addLanguages,
										function(language)
										{
											return $('<tr>')
											.append
											(	$('<td>')
												.attr('title', Languages.get(language).Name)
												.text(Languages.get(language).Name),
												$('<td>')
												.attr('title', Languages.get(language).Code)
												.text(Languages.get(language).Code)
											);
										}
									)
								)
							)
						]
					}
				);
			}
			//#endregion
			//#region Notify about added voice talents
			if(!_.isEmpty(mpr.addVoiceTalents))
			{
				wizard.addRow
				(	{ message: 'The following voice talents will be added to this application:', icon: 'information' },
					{
						columns:
						[
							$('<table class="addVoiceTalents">')
							.append
							(	$('<thead>')
								.append
								(	$('<tr class="ui-widget-header">')
									.append
									(	$('<th>').text('Name'),
										$('<th>').text('Gender'),
										$('<th>').text('Language')
									)
								),
								$('<tbody>')
								.append
								(	_.map
									(	mpr.addVoiceTalents,
										function(voiceTalent)
										{
											return $('<tr>')
											.append
											(	$('<td>')
												.attr('title', VoiceTalents.get(voiceTalent).Name)
												.text(VoiceTalents.get(voiceTalent).Name),
												$('<td>')
												.attr('title', VoiceTalents.get(voiceTalent).Gender)
												.text(VoiceTalents.get(voiceTalent).Gender),
												$('<td>')
												.attr('title', Languages.get(VoiceTalents.get(voiceTalent).Language).Name)
												.text(Languages.get(VoiceTalents.get(voiceTalent).Language).Name)
											);
										}
									)
								)
							)
						]
					}
				);
			}
			//#endregion
			//#region Notify about renamed labels
			if(!_.isEmpty(mpr.renamedLabels))
			{
				wizard.addRow
				(	{ message: 'The following labels will be renamed:', icon: 'information' },
					{
						columns:
						[
							$('<table class="renamedLabels">')
							.append
							(	$('<thead>')
								.append
								(	$('<tr class="ui-widget-header">')
									.append
									(	$('<th>').text('Old'),
										$('<th>').text('New')
									)
								),
								$('<tbody>')
								.append
								(	_.map
									(	mpr.renamedLabels,
										function(newName, oldName)
										{
											return $('<tr>')
											.append
											(	$('<td>').text(oldName).attr('title', oldName),
												$('<td>').text(newName).attr('title', newName)
											);
										}
									)
								)
							)
						]
					}
				);
			}
			//#endregion
			//#region Notify about added definitions
			if(!_.isEmpty(mpr.addDefinitions))
			{
				wizard.addRow
				(	{ message: 'The following definitions will be added to this application:', icon: 'information' },
					{
						columns:
						[
							$('<table class="addDefinitions">')
							.append
							(	$('<thead>')
								.append
								(	$('<tr class="ui-widget-header">')
									.append
									(	$('<th>').text('Name'),
										$('<th>').text('Type'),
										$('<th>').text('Summary')
									)
								),
								$('<tbody>')
								.append
								(	_.map
									(	<any>mpr.addDefinitions,
										function(definition: any)
										{
									return $('<tr>')
											.append
											(	$('<td>').text(definition.Name).attr('title', definition.Name),
												$('<td>').text(definition.legend()).attr('title', definition.legend()),
												$('<td>').text(definition.summary()).attr('title', definition.summary())
											);
										}
									)
								)
							)
						]
					}
				);
			}
			//#endregion
			//#region Notify when there are no issues
			if(!wizard.hasContent())
			{
				wizard.addRow
				(
					{
						message: `${mpr.clipModules.length} ${'module'.quantity(mpr.clipModules.length)} can be imported without issues.`,
						icon: 'information'
					}
				);
			}
			//#endregion

			return wizard;
		}
		//#endregion
		//#region updateApplicationProperties
		private		updateApplicationProperties(): JQueryPromise<void>
		{
			let mpr	= this;

			return $.Deferred<void>(function(defer)
			{
				if(_.isEmpty(mpr.addLanguages) && _.isEmpty(mpr.addVoiceTalents))
					defer.resolve();
				else
				{
					_.each
					(	mpr.addLanguages,
						function(language)
						{
							mpr.application.Languages.push(language);
						}
					);

					_.each
					(	mpr.addVoiceTalents,
						function(voiceTalent)
						{
							(mpr.application as Applications.SpeechApplication).VoiceTalents.push(voiceTalent);
						}
					);

					mpr.pageState.page.applicationPage('saveProperties', mpr.application);
					defer.resolve();
				}
			}).promise();
		}
		//#endregion
		//#region importModule
		private		importModule(): JQueryPromise<void>
		{
			let mpr	= this;

			return $.Deferred<void>(function(defer)
			{
				_.each
				(	mpr.clipModules,
					function(module, i)
					{
						//#region keep track of where this module originated from
						if(module.IsTemplate)
						{
							module.IsTemplate		= false;
							module.BasedOnTemplate	= module.ModuleId;
						}

						module.BasedOnCopy		= module.ModuleId;
						//#endregion

						let mi	= mpr.moduleInformation[module.ModuleId];
						module.ModuleId	= mi.moduleID;
						if(!mi.override)
							(mpr.application as Applications.FlowApplication).Modules.push( ModuleReferences.ModuleReference.fromModule(module) );
						defer.resolve();
					}
				);
			}).promise();
		}
		//#endregion
		//#region resolveLanguageComponentsPass1
		private		resolveLanguageComponentsPass1(languageComponents: StringDictionary<Array<ModuleComponents.ModuleComponent>>): void
		{
			if(languageComponents)
			{
				_.each(languageComponents, (components) => this.resolveComponentsPass1(components));
			}
		}
		//#endregion
		//#region resolveComponentsPass1
		private		resolveComponentsPass1(components: Array<ModuleComponents.ModuleComponent>): void
		{
			if(components)
			{
				for(let i = 0; i < components.length; ++i)
					components[i] = this.resolveComponentPass1(components[i]);
			}
		}
		//#endregion
		//#region resolveComponentPass1
		private		resolveComponentPass1(component: ModuleComponents.ModuleComponent): ModuleComponents.ModuleComponent
		{
			let	result	= component;
			component.ID	= Guid.newGuid();

			//#region conditionBlock
			if(component instanceof ModuleComponents.ConditionBlock)
			{
				this.resolveComponentsPass1(component.ConditionContents);
			}
			//#endregion
			//#region loopBlock
			else
			if(component instanceof ModuleComponents.LoopBlock)
			{
				this.resolveComponentsPass1(component.LoopContents);
			}
			//#endregion
			//#region moduleCase
			else
			if(component instanceof ModuleComponents.ModuleCase)
			{
				this.resolveComponentsPass1(component.When);
				this.resolveComponentsPass1(component.Otherwise);
			}
			//#endregion
			//#region question
			else
			if(component instanceof ModuleComponents.Question)
			{
				if(component.QuestionType === 'Normal' || component.QuestionType === 'OpenEnded')
				{
					let oLabel		= component.QuestionLabel.toUpperCase();
					let oDefinition	= Definitions.questionPrefix + oLabel;
					let oKey		= oDefinition.toLowerCase();
					let label		= oLabel;
					let definition	= oDefinition;
					let key			= definition.toLowerCase();
					let occurance	= 1;

					while(label in this.application.Labels)
					{
						++occurance;
						label		= oLabel		+ occurance;
						definition	= oDefinition	+ occurance;
						key			= definition.toLowerCase();
					}

					if(label !== oLabel)
					{
						this.renamedLabels[oLabel]	= label;
						if(component.QuestionType === 'Normal')
							this.renamedDefinitions[Definitions.questionPrefix + oLabel]	= Definitions.questionPrefix + label;
					}

					this.addLabels[label]	= component.ID;

					if(component.QuestionType === 'Normal')// && !(oKey in this.clipApplication.Definitions))
					{
						if(definition !== oDefinition)
							this.renamedDefinitions[oDefinition]	= definition;

						this.addDefinitions[key]	= Definitions.deserialize($.extend({}, this.clipApplication.Definitions[oKey], { Name: definition }));
					}

					component.QuestionLabel		= label;
				}
			}
			//#endregion
			//#region goto
			else
			if(component instanceof ModuleComponents.GoTo)
			{
				let	moduleID	= component.Target && component.Target.Reference;
				if(moduleID in this.moduleInformation)
				{
					let	mi	= this.moduleInformation[moduleID];

					component.Target.Reference	= mi.moduleID;
					component.Target.Name		= mi.name;
				}
				else if (component.Target && component.Target.Name)
				{
					let	mr		= this.application.getReferenceByName(component.Target.Name);
					if(mr)
					{
						component.Target.Reference	= mr.Reference;
						component.Target.Name		= mr.Name;
					}
					else
					{
						this.unresolvedGoTos.push(component.Target.Name);

						result	= new ModuleComponents.Note({ NoteString: [ `GoTo ${component.Target.Name}` ], ToDo: true, InternalNote: true });
					}
				}
			}
			//#endregion
			//#region transfer
			else
			if(component instanceof ModuleComponents.Transfer)
			{
				let oLabel		= component.TransferLabel.toUpperCase();
				let label		= oLabel;
				let occurance	= 1;

				while(label in this.application.Labels)
				{
					++occurance;
					label		= oLabel		+ occurance;
				}

				if(label !== oLabel)
					this.renamedLabels[oLabel]	= label;
				this.addLabels[label]	= component.ID;
			}
			//#endregion
			//#region ModuleAction
			else if(component instanceof ModuleComponents.ModuleAction)
			{
				let	moduleID	= component.Target && component.Target.Reference;
				if(moduleID in this.moduleInformation)
				{
					let	mi	= this.moduleInformation[moduleID];

					component.Target.Reference	= mi.moduleID;
					component.Target.Name		= mi.name;
				}
				else if (component.Target && component.Target.Name)
				{
					let	mr		= this.application.getReferenceByName(component.Target.Name);
					if(mr)
					{
						component.Target.Reference	= mr.Reference;
						component.Target.Name		= mr.Name;
					}
					else
					{
						this.unresolvedGoTos.push(component.Target.Name);

						result	= new ModuleComponents.Note({ NoteString: [ `STAR TRANSFER ${component.Target.Name}` ], ToDo: true, InternalNote: true });
					}
				}
			}
			//#endregion
			return result;
		}
		//#endregion
		//#region resolveLanguageComponentsPass2
		private		resolveLanguageComponentsPass2(languageComponents: StringDictionary<Array<ModuleComponents.ModuleComponent>>): void
		{
			if(languageComponents)
			{
				_.each(languageComponents, (components) => this.resolveComponentsPass2(components));
			}
		}
		//#endregion
		//#region resolveComponentsPass2
		private		resolveComponentsPass2(components: Array<ModuleComponents.ModuleComponent>): void
		{
			if(components)
			{
				for(let i = 0; i < components.length; ++i)
					components[i] = this.resolveComponentPass2(components[i]);
			}
		}
		//#endregion
		//#region resolveComponentPass2
		private		resolveComponentPass2(component: ModuleComponents.ModuleComponent): ModuleComponents.ModuleComponent
		{
			//#region conditionBlock
			if(component instanceof ModuleComponents.ConditionBlock)
			{
				this.resolveCondition(component.Condition);
				this.resolveComponentsPass2(component.ConditionContents);
			}
			//#endregion
			//#region loopBlock
			else
			if(component instanceof ModuleComponents.LoopBlock)
			{
				this.resolveComponentsPass2(component.LoopContents);
			}
			//#endregion
			//#region moduleCase
			else
			if(component instanceof ModuleComponents.ModuleCase)
			{
				component.initCondition();
				this.resolveComponentsPass2(component.When);
				this.resolveComponentsPass2(component.Otherwise);
			}
			//#endregion
			//#region moduleAction
			else
			if(component instanceof ModuleComponents.ModuleAction)
			{
				if(component.ActionType === 'GetUsersByMrn' || component.ActionType === 'GetUsersByPhone' || component.ActionType === 'SetDefinition')
					component.ActionDefinition	= this.resolveDefinition(component.ActionDefinition);

				if(component.ActionType === 'SetDefinition')
					this.resolvePrompts(component.ActionValue);
			}
			//#endregion
			//#region question
			else
			if(component instanceof ModuleComponents.Question)
			{
				this.resolvePrompts(component.QuestionPrompt);
				_.each(component.PardonMes, (pm) => this.resolvePrompts(pm));
				this.resolvePrompts(component.HoldPrompt);
				this.resolvePrompts(component.ReadyPrompt);
			}
			//#endregion
			//#region statement
			else
			if(component instanceof ModuleComponents.Statement)
			{
				this.resolvePrompts(component.Prompts);
			}
			//#endregion
			//#region transfer
			else
			if(component instanceof ModuleComponents.Transfer)
			{
				this.resolvePrompts(component.TransferNumber);
				this.resolvePrompts(component.CallerID);
				this.resolvePrompts(component.Intro);
				this.resolvePrompts(component.Music);
				this.resolvePrompts(component.Whisper);
				this.resolvePrompts(component.Presence);
				this.resolvePrompts(component.IvrNavigation);
				this.resolvePrompts(component.PostAccept);
			}
			//#endregion

			return component;
		}
		//#endregion
		//#region resolvePrompts
		private		resolvePrompts(promptList: PromptLists.PromptList): void
		{
			if(promptList)
			{
				_.each
				(	promptList.List,
					(prompt) =>
					{
						if(this.unbind)
							prompt.unbind();

						if(prompt instanceof Prompts.DynamicPrompt)
						{
							prompt.Definition	= this.resolveDefinition(prompt.Definition);
						}
						else
						if(prompt instanceof Prompts.MarkedPromptComposite)
						{
							_.each
							(	prompt.Fragments,
								(fragment) =>
								{
									if(fragment instanceof Fragments.DefinitionFragment)
									{
										fragment.Definition	= this.resolveDefinition(fragment.Definition);
									}
								}
							);
						}
					}
				);
			}
		}
		//#endregion
		//#region resolveCondition
		private		resolveCondition(condition: Conditions.Condition): void
		{
			this.resolveDefinitionNamesHost(condition);
		}
		//#endregion
		//#region resolveDefinition
		private		resolveDefinition(definition: string): string
		{
			if(definition)
			{
				let key		= definition.toLowerCase();

				if(definition in this.renamedDefinitions)
					return this.renamedDefinitions[definition];
				else
					this.TryToAddDefinition(key);
			}

			return definition;
		}
		//#endregion

		/**
		 * Gets all definition names in a host. Renames those it can, updating the host.
		 * retrieves the rest into addDefinitions array.
		 * @param host
		 */
		private resolveDefinitionNamesHost(host: Definitions.DefinitionNameHost)
		{
			let names = host.scanDefinitions();
			if (names)
				for (let i = 0; i < names.length; i++)
				{
					let name = names[i].toLowerCase();
					if(name in this.renamedDefinitions)
						host.renameDefinition(name, this.renamedDefinitions[name]);
					else 
						this.TryToAddDefinition(name);

				}
		}

		private resolveHtmlContent(html: string)
		{
			let names = HTMLEditor.getDefinitionsUsedInWidgets(html, this.clipApplication);
			if (names)
				for (let i = 0; i < names.length; i++)
				{
					let name = names[i].toLowerCase();
					if(name in this.renamedDefinitions)
						HTMLEditor.renameDefinition(html, name, this.renamedDefinitions[name], this.application);
					else 
						this.TryToAddDefinition(name);
				}

		}
		/**
		 * Updates addDefinitions if feasable.
		 * @param name
		 */
		private TryToAddDefinition(name: string) : boolean
		{
			if(!(name in this.application.Definitions || name in this.addDefinitions) && name in this.clipApplication.Definitions)
			{
				this.addDefinitions[name] = Definitions.deserialize(this.clipApplication.Definitions[name]);
				return true;
			}
			return false;
		}
	}


	//#region ModulePasteResolver
	export function resolve(pageState: () => PageStateProxy, clipboard?: InternalClipboard.Clipboard, message?: string): JQueryPromise<Array<Modules.Module>>
	{
		return $.Deferred<Array<Modules.Module>>(function(defer)
		{
			if(clipboard || InternalClipboard.type === 'modules')
			{
				clipboard		= clipboard || InternalClipboard.paste();

				new MPR(pageState(), _.map(clipboard.items, (m) => Modules.deserialize(m)), Applications.deserialize(clipboard.application), InternalClipboard.hostname, message).resolve()
				.done((modules) => defer.resolve(_.map(modules, (m) => Modules.deserialize(m))))
				.fail(defer.fail)
				;
			}
			else
			{
				Dialogs.message
				(	'Paste Module',
					'The clipboard does not contain a module'
				)
				.always(defer.reject);
			}
		}).promise();
	};
	//#endregion
}
