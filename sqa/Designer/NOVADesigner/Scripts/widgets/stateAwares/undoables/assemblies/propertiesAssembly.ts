namespace Widget.PropertiesAssembly
{
	import Value = Modules.Module;

	export interface Options extends Widget.Assembly.Options
	{
	}

	export interface Widget extends Widget.Assembly.Widget
	{
		options:							Options;

		setValue(module: Value):			JQueryPromise<void>;
		getValue():							Modules.Module;
	}


	$.widget
	(	'eliza.propertiesAssembly',
		$.eliza.assembly,
		{
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('propertiesAssembly');
			},
			//#endregion
			//#region override(assembly) setValue
			setValue:						function(module: Modules.Module)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.pageState.application;
				let page		= widget.pageState.page;

				return $.Deferred(function(defer)
				{
					element.data('moduleId',			module.ModuleId);
					element.data('applicationId',		module.ApplicationId);
					element.data('isTemplate',			module.IsTemplate);
					element.data('basedOnTemplate',		module.BasedOnTemplate);
					element.data('basedOnCopy',			module.BasedOnCopy);
					element.data('isRandom',			module.IsRandom);
					element.data('created',				module.Created);
					element.data('createdUser',			module.CreatedUser);
					element.data('lastModified',		module.LastModified);
					element.data('lastModifiedUser',	module.LastModifiedUser);

					//#region create the form
					let form		=
					{
						columnWidth:	400,
						rows:
						[
							{
								label:			'Name',
								columns:
								[
									UI.Field.text
									(	module.Name,
										{

											pageState:			widget.pageState.proxy,
											name:				'moduleName',
											title:				'Name',
											required:			true,
											severity:			'error',
											trim:				true,
											compressWhitespace:	true,
											validator:		function(control)
											{
												//#region Check the module name for conflicts with existing modules
												let name = control.val().toLowerCase();

												if(page.applicationPage('checkModuleName', name, module.ModuleId))
													return null;
												else
													return 'Module Name is in use';
												//#endregion
											}
										}
									)
								]
							},
							{
								label:			'Tags',
								columns:
								[
									$('<div name="moduleTags">').tags(widget._passthroughOptions()).val(module.ModuleTags)
								]
							}
						]
					};
					//#endregion
					//#region add voice talents to the form
					if(module instanceof Modules.VoiceModule)
					{
						for(let i = 0; i < application.Languages.length; ++i)
						{
							let lang			= application.Languages[i];
							let languageName	= Languages.get(lang).Name;
							let vtName			= module.VoiceTalents[lang];
							let vtSelect		= <StringDictionary<string>>{};

							if(application instanceof Applications.SpeechApplication)
							{
								$.each
								(	application.VoiceTalents,
									function(j, voiceTalent)
									{
										let vt = VoiceTalents.get(voiceTalent);

										if(voiceTalent && vt.Language === lang)
										{
											vtSelect[vt.Name] = `${vt.Name} (${vt.Gender}) - ${languageName}`;
										}
									}
								);
							}

							if(!vtName)
							{
								if(_.size(vtSelect) === 1)
								{
									vtName						= _.keys(vtSelect)[0];
									module.VoiceTalents[lang]	= vtName;

									if (module.Name !== 'New Module')	//HACK to block the balloon when a new module was created because the properties is already showing the details
										widget._notify($('<div>').text(`${module.Name}: The Voice Talent for ${Languages.get(lang).Name} Has Been Set to ${vtName}.`));
									widget._setOption('dirty', true);
								}
							}

							form.rows.push
							(
								{
									label:			'Voice Talent (' + languageName + ')',
									columns:
									[
										UI.Field.select
										(	vtName,
											{
												pageState:		widget.pageState.proxy,
												name:			'voiceTalent',
												title:			'Voice Talent (' + languageName + ')',
												required:		true,
												values:			vtSelect,
												placeholder:	'Voice Talent',
												attributes:		{ lang: lang }
											}
										)
									]
								}
							);
						}
					}
					//#endregion
					//#region add From, Subject, and Preheader overrides per language defined on the app
					else if(module instanceof Modules.EmailModule)
					{
						for(let i = 0; i < application.Languages.length; ++i)
						{
							let lang			= application.Languages[i];
							let languageName	= Languages.get(lang).Name;
							let data = module.LanguageData[lang];
							if (!data)
								data = new Modules.EmailModuleLanguage();

							form.rows.push
							(
								//#region From Field
								{
									label:		`From email address (${languageName})`,
									columns:
									[
										$(`<p name="fromField" language="${lang}">`)
										.promptList
										(
											{
												pageState:		widget.pageState.proxy,
												placeholder:	'Email address',
												title:			'From this email address',
												required:		false,
												multiline:		false,
												alternation:	true,	// Lennie says due to LineOfBusiness selecting domains
												definitionList:	false,
												synthesized:	false
											}
										)
										.val(data.FromField)
									]
								},
								//#endregion
								//#region FromDisplayName Field
								{
									label:		`From display name (${languageName})`,
									columns:
									[
										$(`<p name="fromDisplayName" language="${lang}">`)
										.promptList
										(
											{
												pageState:		widget.pageState.proxy,
												placeholder:	'Display name',
												title:			'From this person',
												required:		false,
												multiline:		false,
												alternation:	true,	// Lennie says due to LineOfBusiness selecting domains
												definitionList:	false,
												synthesized:	false
											}
										)
										.val(data.FromDisplayName)
									]
								},
								//#endregion
								//#region Subject Line
								{
									label:		`Subject Line (${languageName})`,
									columns:
									[
										$(`<p name="subjectLine" language="${lang}">`)
										.promptList
										(
											{
												pageState:		widget.pageState.proxy,
												placeholder:	'Subject line',
												title:			'Subject line',
												required:		false,
												multiline:		false,
												alternation:	true,
												definitionList:	false,
												synthesized:	false
											}
										)
										.val(data.SubjectLine)
									]
								},
								//#endregion
								//#region Preheader
								{
									label:		`Preheader (${languageName})`,
									columns:
									[
										$(`<p name="preheader" language="${lang}">`)
										.promptList
										(
											{
												pageState:		widget.pageState.proxy,
												placeholder:	'Preheader',
												title:			'Text to appear on an email overview',
												required:		false,
												multiline:		false,
												alternation:	true,
												definitionList:	false,
												synthesized:	false
											}
										)
										.val(data.Preheader)
									]
								}
								//#endregion
							);
						}
					}
					//#endregion
					element.empty().attr('type', module.$type).append( UI.Form.create(form) );

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(assembly) getValue
			getValue:						function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let application	= widget.pageState.application;
				let module			= Modules.deserialize						// We don't really know what kind of Module object to create
				(																// So, we will let the module deserializer figure that out
					{
						$type:					element.attr('type'),
						ModuleId:				+element.data('moduleId'),
						ApplicationId:			+element.data('applicationId'),
						Name:					element.find('[name=moduleName]').val(),
						ModuleTags:				element.find('[name=moduleTags]').tags('getValue'),
						IsTemplate:				element.data('isTemplate'),
						BasedOnTemplate:		element.data('basedOnTemplate'),
						BasedOnCopy:			element.data('basedOnCopy'),
						IsRandom:				element.data('isRandom'),
						Created:				element.data('created'),
						CreatedUser:			element.data('createdUser'),
						LastModified:			element.data('lastModified'),
						LastModifiedUser:		element.data('lastModifiedUser'),
						VoiceTalents:			<StringDictionary<string>>{},
					}
				);

				if(module instanceof Modules.VoiceModule)
				{
					element.find('[name=voiceTalent]').each
					(	function()
						{
							module.VoiceTalents[$(this).attr('lang')] = $(this).val();
						}
					);
				}
				if (module instanceof Modules.EmailModule)
				{
					for(let i = 0; i < application.Languages.length; ++i)
					{
						let lang = application.Languages[i];
						let langData = new Modules.EmailModuleLanguage();
						langData.FromField = _.defaultTo(element.find(`[name=fromField][language=${lang}]`).val(), null);
						langData.FromDisplayName = _.defaultTo(element.find(`[name=fromDisplayName][language=${lang}]`).val(), null);
						langData.SubjectLine = _.defaultTo(element.find(`[name=subjectLine][language=${lang}]`).val(), null);
						langData.Preheader = _.defaultTo(element.find(`[name=preheader][language=${lang}]`).val(), null);
						module.LanguageData[lang] = langData;
					}
				}

				return module;
			},
			//#endregion
			//#region renameDefinition
			/**
			Definitions editors that rename a definition can have the assembly also rename that definition.
			*/
			renameDefinition: function(originalName: string, newName: string)
			{
				let widget	= <Widget>this;
				let element			= widget.element;
				let application	= widget.pageState.application;

				let changed = false;
				let module = <Modules.Module>this.getValue();
				if (module instanceof Modules.EmailModule)
				{
					for (let name in module.LanguageData)
					{
						let ld = module.LanguageData[name];
						if (ld.renameDefinition(originalName, newName))
							changed = true;
					}
				}
				if (changed)
				{
					this.setValue(module);
					element.closest('.pane').pane('option', 'dirty', true);
				}

			}
			//#endregion

		}
	);
}

interface JQueryElizaNamespace
{
	propertiesAssembly(options?: Widget.PropertiesAssembly.Options, element?: JQuery): Widget.PropertiesAssembly.Widget;
}

interface JQuery
{
	propertiesAssembly(...args: any[]):		any;
}
