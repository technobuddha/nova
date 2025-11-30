namespace Widget.AudioUploadPane
{
	export interface Options	extends Widget.UploadPane.Options
	{
	}

	export interface Widget		extends Widget.UploadPane.Widget
	{
		options:									Options;

		pendingChecks:								number;
		busy:										boolean;
		dupKeys:									Array<string>;
		duplicates:									StringDictionary<any>;	//FIXME
		wavs:										StringDictionary<any>;	//FIXME
		wavCount:									number;
		displayDialog:								JQuery;
		displayProgress:							JQuery;
		displayTable:								JQuery;					//?
		displayKeys:								any;					//FIXME
		uploads:									Array<any>;				//FIXME
		uploadDialog:								JQuery;
		uploadProgress:								JQuery;
		// Local list of filenames with their override duplicate checkbox marked
		// Allows retention of that mark as the tiles tend to get refreshed.
		fileNamesToOverride:						Array<string>;

		_checkDuplicates():							void;
	}

	$.widget
	(	'eliza.audioUploadPane',
		$.eliza.uploadPane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Audio Upload',
				accept:				'audio/wav',
				pattern:			/\.(wav)$/i,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget.fileNamesToOverride = [];

				element
				.addClass('audioUploadPane')
				.on('update',	() => widget._checkDuplicates());
			},
			//#endregion
			//#region override(uploadPane) _createDetails
			_createDetails:					function(file)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<JQuery>(function(defer)
				{
					let reader	= new FileReader();
					let details	= $();
					reader.onload	= function(event: Event)
					{
						let data	= (event.target as FileReader).result;
						let wav		= new Wav.Parser(data, file.type);
						if(wav.ok)
						{
							if(wav.language)
								wav.language	= Languages.get(wav.language).Name;
							else
							{
								wav.language	= file.name.toLowerCase().endsWith('_sp.wav') || file.name.toLowerCase().startsWith('sp_')
												? 'Spanish'
												: 'English'
											;
							}

							defer.resolve
							(	$('<div class="details">')
								.append
								(	$('<div class="form">')
									.append
									(	UI.Form.create
										(
											{
												labelWidth:		200,
												columnWidth:	800,
												rows:
												[
													{
														errorMessageName:	'isDuplicate',
													},
													{
														errorMessageName:	'inCloud',
													},
													{
														label:			null,
														columns:
														[
															$.eliza.audioEditor().element.attr('name', 'audio').val(data)
														]
													},
													{
														label:			'Prompt Text',
														columns:
														[
															UI.Field.textarea
															(	wav.comment,
																{
																	name:			'promptText',
																	required:		true,
																	label:			'Prompt Text',
																	placeholder:	'Prompt Text',
																}
															)
														]
													},
													{
														label:			'Voice Talent',
														columns:
														[
															UI.Field.select
															(	wav.artist,
																{
																	name:			'voiceTalent',
																	required:		true,
																	values:			VoiceTalents.select,
																	label:			'Voice Talent',
																	placeholder:	'Voice Talent',
																}
															)
														]
													},
													{
														label:			'Tags',
														columns:
														[
															UI.Field.text
															(	wav.tag,
																{
																	name:			'tags',
																	required:		false,
																	label:			'Tags',
																	placeholder:	'Tags',
																}
															)
														]
													},
													{
														label:			'Notes',
														columns:
														[
															UI.Field.text
															(	String.empty,
																{
																	name:			'notes',
																	required:		false,
																	label:			'Notes',
																	placeholder:	'Notes',
																}
															)
														]
													},
													{
														label:			'Date Recorded',
														columns:
														[
															$('<div name="dateRecorded">').text(wav.created)
														]
													},
													{
														label:			'Duration',
														columns:
														[
															$('<div name="duration">').text(wav.duration)
														]
													}
												]
											}
										)
									)
									.on
									(	'update',
										function()
										{
											let promptText	= $(this).find('[name=promptText]').val();
											let voiceTalent	= $(this).find('[name=voiceTalent]').val();
											let language	= Languages.get(VoiceTalents.get(voiceTalent).Language).Name;
											let tags		= $(this).find('[name=tags]').val();
											let notes		= $(this).find('[name=notes]').val();

											$(this).find('[name=audio]')
											.audioEditor
											(	'option',
												{
													tags:
													{
														'IART':		voiceTalent,
														'ICMT':		promptText,
														'ILNG':		language,
														'ITAG':		tags,
														'ISBJ':		notes,
														'IKEY':		String.empty,
													}
												}
											);
										}
									)
									.trigger('update')
								)
							);
						}
					};

					reader.readAsArrayBuffer(file);
				}).promise();
			},
			//#endregion
			//#region override(uploadPane) _removeTile
			_removeTile:				function(tile)
			{
				let widget	= <Widget>this;
				if (tile.find('[name=overrideDuplicate]').length)
				{
					let fileName = tile.find('.filename').attr('filename');
					widget.fileNamesToOverride.removeValue(fileName);
				}
				widget._super(tile);
			},
			//#endregion
			//#region override(uploadPane) _readyToProcess
			_readyToProcess:			function()
			{
				let widget	= <Widget>this;

				widget._checkDuplicates();
			},
			//#endregion
			//#region override(uploadPane) _upload
			_upload:				function(tile)
			{
				let widget			= this;
				let element			= widget.element;
				let promptText		= tile.find('[name=promptText]').val().correctMSWord().trim();
				let voiceTalent		= tile.find('[name=voiceTalent]').val();
				let tags: string	= tile.find('[name=tags]').val();
				let notes			= tile.find('[name=notes]').val();
				let dateRecorded	= tile.find('[name=dateRecorded]').text();
				let duration		= tile.find('[name=duration]').text();
				let dataURL			= tile.find('[name=audio]').audioEditor('getValue').dataURL('audio/wav');
				let vt				= VoiceTalents.get(voiceTalent);
				let gender			= Genders.get(vt.Gender).Name;
				let language		= Languages.get(vt.Language).Name;

				widget._queueUpload
				(	()	=>
					{
						return $.Deferred<void>(function(defer)
						{
							let od = tile.find('[name=overrideDuplicate]');
							if (od.length && $(od[0]).prop('checked'))
							{
								AudioPrompts.Service.deprecate($(od[0]).attr('value'))
								.done
								(	function(deprecatedAP)
									{
										AudioPrompts.Service.upload
										(	promptText,
											language,
											voiceTalent,
											gender,
											tags,
											notes,
											dateRecorded,
											duration,
											dataURL
										)
										.done(defer.resolve)
										.fail(defer.reject);
									}
								)
								.fail(defer.reject);
							}
							else
							{
								AudioPrompts.Service.upload
								(	promptText,
									language,
									voiceTalent,
									gender,
									tags,
									notes,
									dateRecorded,
									duration,
									dataURL
								)
								.done(defer.resolve)
								.fail(defer.reject);
							}

						}).promise();
					}
				);
			},
			//#endregion
			//#region _checkDuplicates
			_checkDuplicates:				function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let checks		= [] as AudioPrompts.AudioDuplicateCheck[];

				widget._busy(true);

				element.find('.tile').each
				(	function()
					{
						let tile	= $(this);

						checks.push
						(
							{
								ID:				tile.prop('id'),
								Filename:		tile.find('.filename').text(),
								PromptText:		tile.find('[name=promptText]').val(),
								VoiceTalent:	tile.find('[name=voiceTalent]').val(),
								Tags:			tile.find('[name=tags]').val(),
							}
						);
					}
				);

				AudioPrompts.Service.checkDuplicates(checks)
				.done
				(	function(results)
					{
						_.each
						(	results,
							function(dcr, id)
							{
								let inCloud = $(`#${id}`).find('[name=inCloud]');
								if(dcr.CloudDuplicate)
								{
									let msg	= 'This prompt duplicates a prompt already uploaded to the cloud.';
									inCloud.empty()
									.append
									(	$('<span>').css('color', 'red').html(msg + '&nbsp;&nbsp;&nbsp;'),
										$('<input>').attr('type', 'checkbox')
										.attr('id', `${id}_overrideDuplicate`)
										.attr('name', 'overrideDuplicate')
										.attr('value', dcr.CloudDuplicate)
										.prop('checked', widget.fileNamesToOverride.indexOf(dcr.Filename) > -1)
										.on
										(	'click',
											function(evt)
											{
												let od = $(this).prop('checked');
												let tile = $(this).closest('.tile');
												if (!od)
												{
													widget._addTileToErrors(tile);
													widget.fileNamesToOverride.removeValue(dcr.Filename);
												}
												else
												{
													widget._removeTileFromErrors(tile);
													if(widget.fileNamesToOverride.indexOf(dcr.Filename) === -1)
														widget.fileNamesToOverride.push(dcr.Filename);
												}
												widget.toolbar();

											}
										),
										$('<label>').attr('for', `${id}_overrideDuplicate`).text('Deprecate the existing audio and upload this audio prompt')
									);

									Errors.set(inCloud, msg);
								}
								else
									Errors.clear(inCloud.empty());

								if(dcr.LocalDuplicates.length)
								{
									let msg	= `This prompt duplicates ${dcr.LocalDuplicates.length > 1 ? 'others' : 'another'} in this batch: ${_.map(dcr.LocalDuplicates, (id) => results[id].Filename).coordinate()}.`;

									Errors.set($(`#${id}`).find('[name=isDuplicate]').empty().append($('<span>').css('color', 'red').text(msg)), msg);
									inCloud.find('[name=overrideDuplicate]').hide();
									inCloud.find('label').hide();
								}
								else
								{
									Errors.clear($(`#${id}`).find('[name=isDuplicate]').text(String.empty));
									inCloud.find('[name=overrideDuplicate]').show();
									inCloud.find('label').show();
								}
							}
						);

						widget._busy(false);
					}
				);
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Audio Upload';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	audioUploadPane(options?: Widget.AudioUploadPane.Options, element?: JQuery): Widget.AudioUploadPane.Widget;
}

interface JQuery
{
	audioUploadPane(...args: any[]):		any;
}
