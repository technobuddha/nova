namespace Widget.ApplicationPropertiesPane
{
	//#region LanguageData
	interface	LanguageData
	{
		voiceTalents?:						Array<string>;
		default?:							boolean;
		languageRule?:						Conditions.Condition;
		FromField?:							PromptLists.PromptList;
		FromDisplayName?:					PromptLists.PromptList;
		SubjectLine?:						PromptLists.PromptList;
		Preheader?:							PromptLists.PromptList;
	}
	//#endregion
	//#region Properties
	interface	Properties
	{
		Name?:								string;
		Description?:						string;
		PopulationType?:					string;
		ReleaseStateId?:					number;
		DefaultLanguage?:					string;
		Languages?:							Array<string>;
		Created?:							string;
		CreatedUser?:						string;
		LastModified?:						string;
		LastModifiedUser?:					string;
		VoiceTalents?:						Array<string>;
		Help?:								PromptLists.PromptList;
		Stop?:								PromptLists.PromptList;
		FromField?:							PromptLists.PromptList;		// obsolete
		SubjectLine?:						PromptLists.PromptList;		// obsolete
		LanguageData?:						StringDictionary<Applications.EmailLanguage>;
	}
	//#endregion
	//#region Options
	export interface Options	extends Widget.Pane.Options
	{
		openInitial?:								boolean;
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Pane.Widget
	{
		options:									Options;

		_fetch():									Properties;
		_changes():									Array<string>;
	}
	//#endregion
	//#region populationTypes
	const populationTypes		=
	<StringDictionary<string>>
	{
		'Adult':			'Adult',
		'Pediatric':		'Pediatric',
		'GenderNeutral':	'Gender Neutral',
		'Household':		'Household'
	};
	//#endregion

	$.widget
	(	'eliza.applicationPropertiesPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Properties',
				openInitial:		false,
				unresolvedWarnings:	true,

			},
			//#endregion
			//#region _create
			_create:				function()
			{
				let widget				= <Widget>this;
				let element				= widget.element;

				widget._super();

				let pageState			= widget.pageState;
				let application			= pageState.application;
				let isEmailApp			= application instanceof Applications.EmailApplication;
				let appSavedOnce = application.Created < application.LastModified;

				let releaseStateValues	= $.extend({ 0: 'No selection' }, ReleaseStates.select);
				let releaseStateId		= _.defaultTo(application.ReleaseStateId,	0).toString();

				//#region form
				let form =
				{
					columnWidth:	550,
					rows:
					[
						//#region hidden data
						{
							columns:
							[
								UI.Field.hidden
								(
									[
										{
											name:	'created',
											value:	application.Created
										},
										{
											name:	'createdUser',
											value:	application.CreatedUser
										},
										{
											name:	'lastModified',
											value:	application.LastModified
										},
										{
											name:	'lastModifiedUser',
											value:	application.LastModifiedUser
										}
									]
								)
							]
						},
						//#endregion
						//#region Application Name
						{
							label:			'Name',
							columns:
							[
								UI.Field.text
								(	application.Name,
									{
										pageState:			pageState.proxy,
										name:				'applicationName',
										title:				'Application Name',
										required:			true,
										placeholder:		'Name',
										severity:			'error',
										trim:				true,
										compressWhitespace:	true,
										validator:		function(control)
										{
											Applications.Service.checkName(application.ProgramId, control.val(), application.ApplicationId)
											.done
											(	function(result)
												{
													if(!result)
														Errors.set(control, 'Application name is in use');
												}
											);

											return null;			//HACK validator is a syncfunction, but this validation is async problem
										}
									}
								)
							]
						},
						//#endregion
						//#region Application Description
						{
							label:			'Description',
							columns:
							[
								UI.Field.textarea
								(	application.Description,
									{
										pageState:		pageState.proxy,
										name:			'applicationDescription',
										title:			'Application Description',
										required:		false,
										placeholder:	'Description',
									}
								)
							]
						},
						//#endregion
						//#region Population Type
						{
							label:			'Population Type',
							columns:
							[
								UI.Field.select
								(	application.PopulationType,
									{
										pageState:		pageState.proxy,
										name:			'populationType',
										title:			'Population Type',
										required:		false,
										values:			populationTypes,
										placeholder:	'Population Type',
									}
								)
							]
						},
						//#endregion
						//#region Release State
						{
							label:			'Release State',
							columns:
							[
								UI.Field.select
								(	releaseStateId,
									{
										pageState:		pageState.proxy,
										name:			'releaseStateId',
										title:			'Release State',
										required:		false,
										values:			releaseStateValues,
										placeholder:	'Release State',
									}
								)
							]
						}
						//#endregion
					]
				};
				//#endregion
				//#region sms form
				if(application instanceof Applications.SmsApplication)
				{
					//#region Help & Stop
					form.rows.push
					(
						//#region Help
						{
							label:		'Help',
							columns:
							[
								$('<p name="help">')
								.promptList( { pageState: pageState.proxy })
								.val(application.Help)
							]
						},
						//#endregion
						//#region Stop
						{
							label:		'Stop',
							columns:
							[
								$('<p name="help">')
								.promptList( { pageState: pageState.proxy })
								.val(application.Stop)
							]
						}
						//#endregion
					);
					//#endregion
				}
				//#endregion
				//#region languages
				let	langData:	StringDictionary<LanguageData>	= application.Languages
				?	 _.fromPairs
					(	_.map
						(	application.Languages,
							function(lang)
							{
								let	data:	LanguageData	= {};

								if(application instanceof Applications.SpeechApplication)
								{
									data.voiceTalents	=	application.VoiceTalents
														?	_.filter(application.VoiceTalents, function(v) { return VoiceTalents.get(v).Language === lang; } )
														:	[]
														;
								}
								else
								if(application instanceof Applications.EmailApplication)
								{
									let ld = application.LanguageData[lang];
									data.languageRule	= ld ? ld.Rules : Applications.getEmailDefaultRule(lang);
									data.FromField		= ld ? ld.FromField : new PromptLists.PromptList();
									data.FromDisplayName	= ld ? ld.FromDisplayName : new PromptLists.PromptList();
									data.SubjectLine	= ld ? ld.SubjectLine : new PromptLists.PromptList();
									data.Preheader		= ld ? ld.Preheader : new PromptLists.PromptList();

								}

								data.default	= application.DefaultLanguage === lang;

								return [ lang, data ];
							}
						)
					)
				:	{}
				;

				form.rows.push
				(
					{
						label:			'Languages',
						columns:
						[
							UI.Field.collection
							(	langData,
								{
									pageState:		pageState.proxy,
									name:			'languages',
									minRows:		1,
									maxRows:		Languages.length,
									columnWidth:	525,
									stripe:			true,
									severity:		'error',
									//#region populate
									populate:			function(lang, data)
									{
										//#region Language
										let lform: Widget.UIform.Options	=
										{
											labelWidth:		150,
											columnWidth:	376,
											rows:
											[
												{	label:	'Language',
													columns:
													[
														$('<div>')
														.append($('<span>').attr('lang', lang).text(Languages.get(lang).Name))
														.append($('<input type="hidden" name="language">').val(lang))
													]
												},
											]
										};
										//#endregion
										//#region Voice Talents
										if(application instanceof Applications.SpeechApplication)
										{
											let vts		= VoiceTalents.selectLanguage(lang);

											lform.rows.push
											(
												{
													label:	'Voice Talents',
													columns:
													[
														UI.Field.collection
														(	data.voiceTalents,
															{
																pageState:		pageState.proxy,
																name:			'voiceTalents',
																attributes:		{ lang: lang },
																minRows:		1,
																severity:		'error',
																maxRows:		_.keys(vts).length,
																columnWidth:	[ 200, 200 ],
																populate:		function(i, vt)
																{
															return	{
																		columns:
																		[
																			$('<div>').append($('<span>').text(vt)).append( $('<input type="hidden" name="voiceTalent">').val(vt) ),
																			$('<span>').text(VoiceTalents.get(vt).Gender)
																		]
																	};
																},
																fetch:			function(rows)
																{
																	return rows.length ? _.map(rows, (row) => $(row).find('[name=voiceTalent]').val()) : [];
																},
																beforeAdd:		function(callback)
																{
																	Dialogs.form
																	(
																		{
																			title:	'Select Voice Talent',
																			form:
																			{
																				rows:
																				[
																					{
																						label:		'Voice Talent',
																						columns:
																						[
																							UI.Field.select
																							(	String.empty,
																								{
																									pageState:		pageState.proxy,
																									name:			'voiceTalent',
																									title:			'Voice Talent',
																									required:		true,
																									values:			_.pickBy(vts, function(v, k) { return element.find(`[name=voiceTalent][value="${k}"]`).length === 0; }),
																								}
																							)
																						]
																					}
																				]
																			}
																		}
																	)
																	.done
																	(	function(form)
																		{
																			callback(null, $(form).find('[name=voiceTalent]').val());
																		}
																	);
																}
															}
														)
													]
												}
											);
										}
										//#endregion
										//#region Rules
										if(application instanceof Applications.EmailApplication)
										{

											lform.rows.push
											(
												{
													label:	'Rules',
													className: 'RulesRow',
													columns:
													[
														$('<div class="modulePane">')	//TODO These are HACKS to get this to style properly...
														.append
														(
															$('<div name="languageRule">').attr('lang', lang).addClass('moduleComponent')
															.standaloneCondition
															(
																{
																	pageState:				widget.pageState.proxy,
																	definitionPlaceholder:	'Language Rule',
																}
															)
															.val(_.defaultTo(<Conditions.ConditionGroup>data.languageRule, Applications.getEmailDefaultRule(lang)))
														)
													]
												}
											);

											lform.rows.push
											(
												//#region From Field
												{
													label:		'From email address',
													columns:
													[
														$('<p name="fromField">')
														.promptList
														(
															{
																pageState:		pageState.proxy,
																placeholder:	'Email address',
																title:			'From this email address',
																required:		appSavedOnce,
																multiline:		false,
																alternation:	true,	// Lennie says due to LineOfBusiness selecting domains
																synthesized:	false,
																definitionList:	false

															}
														)
														.val(data.FromField)
													]
												},
												//#endregion
												//#region FromDisplayName Field
												{
													label:		'From display name',
													columns:
													[
														$('<p name="fromDisplayName">')
														.promptList
														(
															{
																pageState:		pageState.proxy,
																placeholder:	'Display name',
																title:			'From this person',
																multiline:		false,
																alternation:	true,	// Lennie says due to LineOfBusiness selecting domains
																synthesized:	false,
																definitionList:	false

															}
														)
														.val(data.FromDisplayName)
													]
												},
												//#endregion
												//#region Subject Line
												{
													label:		'Subject Line',
													columns:
													[
														$('<p name="subjectLine">')
														.promptList
														(
															{
																pageState:		pageState.proxy,
																placeholder:	'Subject line',
																title:			'Subject line',
																required:		appSavedOnce,
																multiline:		false,
																alternation:	true,
																synthesized:	false
															}
														)
														.val(data.SubjectLine)
													]
												},
												//#endregion
												//#region Preheader
												{
													label:		'Preheader',
													columns:
													[
														$('<p name="preheader">')
														.promptList
														(
															{
																pageState:		pageState.proxy,
																placeholder:	'Preheader',
																title:			'Text to appear on an email overview',
																required:		appSavedOnce,
																multiline:		false,
																alternation:	true,
																synthesized:	false
															}
														)
														.val(data.Preheader)
													]
												}
												//#endregion
											);
										}
										//#endregion

										//#region Default Language
										lform.rows.push
										(
											{
												label:		'Default',
												columns:
												[
													$('<input type="radio" name="defaultLanguage">')
													.val(lang)
													.prop('checked',  data.default)
												]
											}
										);
										//#endregion

										let createdForm = UI.Form.create(lform);

								return	{
											columns:	[ createdForm ]
										}
									},
									//#endregion
									//#region fetch
									fetch:			function(rows)
									{
								return	rows.length
										?	_.fromPairs
											(	_.map
												(	rows,
													function(row)
													{
														let	lang					= $(row).find('[name=language]').val();
														let data:	LanguageData	= {}

														if(application instanceof Applications.SpeechApplication)
															data.voiceTalents	= _.map($(row).find('[name=voiceTalent]'), (vt) => $(vt).val());
														else
														if(application instanceof Applications.EmailApplication)
														{
															data.languageRule	= $(row).find('[name=languageRule]').standaloneCondition('getValue');
															data.FromField		= $(row).find('[name=fromField]').val();
															data.FromDisplayName	= $(row).find('[name=fromDisplayName]').val();
															data.SubjectLine	= $(row).find('[name=subjectLine]').val();
															data.Preheader		= $(row).find('[name=preheader]').val();
														}
														data.default	= $(row).find('[name=defaultLanguage]').prop('checked');

														return [ lang, data ];
													}
												)
											)
										:	{}
										;
									},
									//#endregion
									//#region beforeAdd
									beforeAdd:		function(callback)
									{
										Dialogs.form
										(
											{
												title:	'Select Language',
												form:
												{
													rows:
													[
														{
															label:		'Language',
															columns:
															[
																UI.Field.select
																(	String.empty,
																	{
																		pageState:		pageState.proxy,
																		name:			'language',
																		title:			'Language',
																		required:		true,
																		values:			_.pickBy(Languages.select, function(v, k) { return element.find('[name=language][value="' + k + '"]').length === 0; }),
																	}
																)
															]
														}
													]
												}
											}
										)
										.done
										(	function(form)
											{
												let lang			= form.find('[name=language]').val();

												widget._setOption('dirty', true);

												callback
												(	lang,
													{
														voiceTalents:	[],
														languageRule:	null,
														default:		element.find('[name=defaultLanguage]:checked').length === 0,
													}
												);
											}
										);
									},
									//#endregion
									//#region onAdd
									onAdd:  function(lang)
									{
										if (isEmailApp)
										{
											let rr = element.find('.RulesRow');
											let lrcontainer = rr.find('[name=languageRule]');
											if (rr.length < 2)
											{
												rr.hide();
												lrcontainer.standaloneCondition('option', 'visible', false);
											}
											else
											{
												rr.show();
												lrcontainer.standaloneCondition('option', 'visible', true);
												lrcontainer.standaloneCondition('validate');
											}
											element.find('[name=languages]').trigger('errorChange');
										}
									},
									//#endregion
									//#region onDelete
									onDel:	function(row)
									{
										if(row.find('[name=defaultLanguage]').prop('checked'))
										{
											element.find('[name=defaultLanguage]').first().prop('checked', true);
										}
										if (isEmailApp)
										{
											let rr = element.find('.RulesRow');
											if (rr.length < 2)
											{
												rr.hide();
												rr.find('[name=languageRule]').standaloneCondition('option', 'visible', false);
											}
											element.find('[name=languages]').trigger('errorChange');
										}
									},
									//#endregion
								}
							)
						]
					}
				);
				//#endregion

				element
				.addClass('applicationPropertiesPane')
				.append( UI.Form.create(form) )
				.append('<br />')	// just add an empty line after the languages form
				;

			// hide the language rules when only one language exists and lacks a condition.
				if (isEmailApp && application.Languages.length === 1)
				{
					for (let lang in langData)
					{
						if (!langData[lang].languageRule)
						{
							let rr = element.find('.RulesRow');
							rr.hide();
							rr.find('[name=languageRule]').standaloneCondition('option', 'visible', false);
							element.find('[name=languages]').trigger('errorChange');
						}
						break;
					}
				}

			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let pageState	= widget.pageState;

		return	[
					new Tools.Button
					(
						{
							icon:		'ui-icon-disk',
							label:		'Save',
							onClick:	() => { widget.save();																},
							enabled:	() => { return element.find('[errorID]').length === 0;								},
							visible:	() => { return pageState.isEditable;												},
						}
					),
					new Tools.Button
					(
						{
							icon:		'ui-icon-close',
							label:		'Close',
							onClick:	() => { widget._close();															},
							visible:	() => { return !pageState.isEditable;												},
						}
					)
				] as Array<Tools.Item>;
			},
			//#endregion
			//#region override(pane) _beforeSave
			/**
			 *	@description			Extends the base method by adding a warning that the application configuration has changed
			 */
			_beforeSave:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							let changes	= widget._changes();

							if(changes.length)
							{
								let ul	= $('<ul>');

								_.each(changes, function(mc) { ul.append( $('<li>').text(mc) ); });

								Dialogs.confirm
								(
									{
										title:		'Application configuration changed',
										message:	$('<div>').append( $('<p>').css( { color: 'red', 'font-size': 'larger', 'font-weight': 'bold', 'text-align': 'center' }).text('This operation can not be undone') ).append( ul ),
									}
								)
								.done(() => defer.resolve())
								.fail(defer.reject);
							}
							else
								defer.resolve();
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region override(pane) _save
			/**
			 *	@description			Overrides the base _save method
			 *							Instructs the application page to update it's properties
			 *							and reloads all modules
			 */
			_save:						function()
			{
				let widget				= <Widget>this;
				let element				= widget.element;
				let options				= widget.options;
				let page				= widget.pageState.page;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							page.applicationPage('saveProperties', widget._fetch());
							widget._setOption('dirty', false);

							let ok = true;
							element.find('[name=fromField], [name=subjectLine], [name=preheader]').each	// NOTE: DisplayText is not required
							(	function()
								{
									if($(this).text() === String.empty)
										ok = false;
								}
							);
							if(ok)
								Errors.clear(widget.pageState.page.find('button[name=properties]'));
							else
								Errors.set(widget.pageState.page.find('button[name=properties]'), 
									'From email address, Subject, and Preheader must be set on each language in Application Properties.');

							defer.resolve();
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region _fetch
			/**
			 *	@description			Private method to retreive the properties from the pane
			 *	@returns				Object with the application properties
			 */
			_fetch:					function()
			{
				let widget						= <Widget>this;
				let element						= widget.element;
				let applicationType				= widget.pageState.applicationType;
				let properties:		Properties	= {};

				properties.Name					= element.find('[name=applicationName]').val();
				properties.Description			= element.find('[name=applicationDescription]').val();
				properties.PopulationType		= element.find('[name=populationType]').val();
				properties.ReleaseStateId		= +element.find('[name=releaseStateId]').val();
				properties.DefaultLanguage		= element.find('[name=defaultLanguage]:checked').val();
				properties.Languages			= _.map(element.find('[name=language]'), (l) => $(l).val());
				properties.Created				= element.find('[name=created]').val()			|| undefined;
				properties.CreatedUser			= element.find('[name=createdUser]').val()		|| undefined;
				properties.LastModified			= element.find('[name=lastModified]').val()		|| undefined;
				properties.LastModifiedUser		= element.find('[name=lastModifiedUser]').val()	|| undefined;

				if(applicationType === 'speechApplication')
					properties.VoiceTalents		= _.map(element.find('[name=voiceTalent]'), (vt) => $(vt).val());
				else
				if(applicationType === 'smsApplication')
				{
					properties.Help				= element.find('[name=help]').val();
					properties.Stop				= element.find('[name=stop]').val();
				}
				else
				if(applicationType === 'emailApplication')
				{
					let langContainers			= element.find('[name=languages] .row.data');
					properties.LanguageData		= _.fromPairs
					(	_.map
						(	langContainers,
							(container) =>
							{
								container			= $(container);
								let item			= new Applications.EmailLanguage();
								item.FromField		= container.find('[name=fromField]').val();
								item.FromDisplayName	= container.find('[name=fromDisplayName]').val();
								item.SubjectLine	= container.find('[name=subjectLine]').val();
								item.Preheader		= container.find('[name=preheader]').val();
								item.Rules			= container.find('[name=languageRule]').val();
								let lang			= container.find('[name=language]').val();
								return [lang, item];
							}
						)
					);
				}

				return properties;
			},
			//#endregion
			//#region _changes
			/*
				*	@description			Private method to return a list of all the changes made that deserve a warning
				*	@returns {Array}		string messages
				*/
			_changes:		function()
			{
				let widget			= <Widget>this;
				let application		= widget.pageState.application;
				let changes			= new Array<string>();
				let properties		= widget._fetch();

				_.each
				(	application.Languages,
					function(lang)
					{
						if(!properties.Languages.includes(lang))
							changes.push( 'Removing language "' + Languages.get(lang).Name + '" from the application will also remove content in all modules.' );
					}
				);

				if(application instanceof Applications.SpeechApplication)
				{
					_.each
					(	application.VoiceTalents,
						function(vt)
						{
							if(properties.Languages.includes(VoiceTalents.get(vt).Language) && !properties.VoiceTalents.includes(vt))
								changes.push
								(	'Removing voice talent "'
								+	vt
								+	'" from the application will unbind any prompts using that voice talent in all modules.'
								);
						}
					);
				}

				return changes;
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:			function(format)
			{
				let widget	= <Widget>this;
				let app		= widget.pageState.application;

				switch (format)
				{
					case 'middle':
					case 'full':
						return 'Application Properties "' + app.Name + '"';
					default:
						return app.Name;
				}
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	applicationPropertiesPane(options?: Widget.ApplicationPropertiesPane.Options, element?: JQuery): Widget.ApplicationPropertiesPane.Widget;
}

interface JQuery
{
	applicationPropertiesPane(...args: any[]):		any;
}
