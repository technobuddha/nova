namespace Widget.AudioPane
{
	//#region Options
	export interface Options	extends Widget.Pane.Options
	{
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Pane.Widget
	{
		options:															Options;
		duplicateID:														string;

		_onUpdate(target: JQuery, event: JQueryEventObject, ui: any):		void;
		_checkDuplicates(audio: AudioPrompts.AudioPrompt):					void;
		_updateTags(audio: AudioPrompts.AudioPrompt):						void;
		_unresolvedErrors():												boolean;

		setValue(audio: AudioPrompts.AudioPrompt):							JQueryPromise<void>;
		getValue():															AudioPrompts.AudioPrompt;
	}
	//#endregion
	//#region widget
	$.widget
	(	'eliza.audioPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Audio',
				name:				null,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;

				widget._super();

				element
				.addClass('audioPane')
				.on('update',	(event, ui) => widget._onUpdate($(this), event, ui))
				;
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							icon:		'eliza-icon-save',
							label:		'Save',
							onClick:	() => { widget.save();										},
							enabled:	() => { return  !widget._unresolvedErrors();  }
						}
					),
				] as Array<Tools.Item>;
			},
			//#endregion
			//#region override(pane) _beforeCloseOptions
			_beforeCloseOptions:		function()
			{
				let widget	= <Widget>this;

				return { unresolvedErrors: widget._unresolvedErrors() };
			},
			//#endregion
			//#region _beforeSave
			_beforeSave:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							if(_.isNil(widget.duplicateID))
								defer.resolve();
							else
							{
								if(!element.find('[name=deprecated]').is(':checked'))
								{
									Dialogs.messageBox( { title: 'Warning', message: 'Marking this prompt as non-deprecated will cause the matching prompt to be marked as deprecated.' } )
									.done(() => defer.resolve())
									.fail(() => defer.reject())
								}
							}
						}
					)
					.fail(defer.reject)
					;
				}).promise();
			},
			//#endregion
			//#region override(pane) _save
			_save:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							let audio	= widget.getValue();
							let editor = element.find('[name=audio]');

							$.Deferred<void>(function(defer1)
							{
								if(!element.find('[name=deprecated]').is(':checked') && !_.isNil(widget.duplicateID))
								{
									AudioPrompts.Service.deprecate(widget.duplicateID)
									.done(() => defer1.resolve())
									.fail(() => defer1.reject())
									;
								}
								else
									defer1.resolve();
							}).promise()
							.done
							(	function()
								{
									AudioPrompts.Service.set(audio)
									.done
									(	function()
										{
											let	wave	= editor.audioEditor('getValue') as ArrayBuffer;
											let dataURL	= wave.dataURL('audio/wav');

												// while Replace is called every time, underneath changes are only made if the wave file has changed
											AudioPrompts.Service.replace(audio.Name, dataURL, editor.audioEditor('option', 'dirty'))
											.done
											(	function(newAudioPrompt)	// changed if newAudioPrompt != null
												{
													widget._setOption('dirty', false);
													defer.resolve();
												}
											)
											.fail(defer.reject);
										}
									)
									.fail(defer.reject);
								}
							)
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:						function(target, event, ui)
			{
				let widget	= <Widget>this;
				let audio	= widget.getValue();

				widget._checkDuplicates(audio);
				widget._updateTags(audio);
			},
			//#endregion
			//#region _checkDuplicates
			_checkDuplicates:				function(audio)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				AudioPrompts.Service.exactMatch
				(	audio.PromptText,
					audio.Language,
					audio.VoiceTalent,
					audio.Gender,
					audio.Tags
				)
				.done
				(	function(exactMatch)
					{
						if(exactMatch !== null && exactMatch !== audio.Name)
						{
							let message = element.find('[name=inCloud]');

							message.text('This record duplicates a prompt in the cloud');
							Errors.set(message, 'This record duplicates a prompt in the cloud');

							widget.duplicateID = exactMatch;
						}
						else
							widget.duplicateID = null;
					}
				);
			},
			//#endregion
			//#region _updateTags
			_updateTags:					function(audio)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('[name=audio]')
				.audioEditor
				(	'option',
					{
						name:			audio.Name,
						tags:
						{
							'IART':		audio.VoiceTalent,
							'ICMT':		audio.PromptText,
							'ILNG':		audio.Language,
							'ITAG':		audio.Tags,
							'ISBJ':		audio.Notes,
							'IKEY':		audio.Deprecated ? 'deprecated' : String.empty,
						}
					}
				);
			},
			//#endregion
			//#region _unresolvedErrors
			_unresolvedErrors:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let found	= element.find('[errorID]');
				switch(found.length)
				{
					case 0:
						return false;
					case 1:
						// errors excluding the one indicating "This record duplicates a prompt in the cloud"
						// User can save in that case.
						return $(found[0]).attr('name') !== 'inCloud';
					default:
						return true;
				}
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:					function()
			{
				return 'Audio';
			},
			//#endregion
			//#region override(pane) setValue
			setValue:						function(audio)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(_.isNil(audio) || audio instanceof AudioPrompts.AudioPrompt)
					{
						if(_.isNil(audio))	audio	= new AudioPrompts.AudioPrompt();

						element.empty()
						.append
						(	UI.Form.create
							(
								{
									columnWidth:	600,
									rows:
									[
										{
											errorMessageName:	'inCloud'
										},
										{
											label:			'Identifer',
											columns:
											[
												$('<div name="name">').text(audio.Name)
											]
										},
										{
											label:			null,
											columns:
											[
												$.eliza.audioEditor().element.attr('name', 'audio')
											]
										},
										{
											label:			'Prompt Text',
											columns:
											[
												UI.Field.textarea
												(	audio.PromptText,
													{
														name:			'promptText',
														required:		true,
														lang:			audio.VoiceTalent ? VoiceTalents.get(audio.VoiceTalent).Language : 'en',
													}
												)
											]
										},
										{
											label:			'Voice Talent',
											columns:
											[
												UI.Field.select
												(	audio.VoiceTalent,
													{
														name:			'voiceTalent',
														required:		true,
														values:			VoiceTalents.select,
														placeholder:	'Voice Talent',
														change:			function() { element.find('[name=promptText]').attr('lang', $(this).val() ? VoiceTalents.get($(this).val()).Language : 'en'); }
													}
												)
											]
										},
										{
											label:			'Tags',
											columns:
											[
												UI.Field.text
												(	audio.Tags,
													{
														name:			'tags',
														required:		false,
														placeholder:	'Tags'
													}
												)
											]
										},
										{
											label:			'Notes',
											columns:
											[
												UI.Field.text
												(	audio.Notes,
													{
														name:			'notes',
														required:		false,
														placeholder:	'Notes'
													}
												)
											]
										},
										{
											label:			'Deprecated',
											columns:
											[
												UI.Field.checkbox
												(	audio.Deprecated,
													{
														name:			'deprecated',
													}
												)
											]
										},
										{
											label:			'Duration',
											columns:
											[
												UI.Field.label
												(	audio.Duration,
													{
														name:			'duration',
													}
												)
											]
										},
										{
											label:			'Date Recorded',
											columns:
											[
												UI.Field.label
												(	audio.DateRecorded,
													{
														name:			'dateRecorded',
													}
												)
											]
										}
									]
								}
							)
						);

						widget._setOption('title', `Audio: ${audio.Name}`);
						widget._updateTags(audio);	// marks the editor as dirty but the user hasn't actually made any changes
						element.find('[name=audio]').audioEditor('option', 'dirty', false);
						widget._checkDuplicates(audio);

						AudioPrompts.Service.download(audio.Name)
						.done
						(	function(arrayBuffer)
							{
								element.find('[name=audio]').audioEditor('setValue', arrayBuffer);
							}
						);
					}
					else
						throw new Error('setValue must be called with an AudioPrompt');

				}).promise();
			},
			//#endregion
			//#region override(pane) getValue
			getValue:						function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let ap			= new AudioPrompts.AudioPrompt();
				ap.Name			= element.find('[name=name]').text();
				ap.PromptText	= element.find('[name=promptText]').val();
				ap.VoiceTalent	= element.find('[name=voiceTalent]').val();
				ap.Gender		= Genders.get(VoiceTalents.get(element.find('[name=voiceTalent]').val()).Gender).Name;
				ap.Language		= Languages.get(VoiceTalents.get(element.find('[name=voiceTalent]').val()).Language).Name;
				ap.Tags			= element.find('[name=tags]').val();
				ap.Notes		= element.find('[name=notes]').val();
				ap.Duration		= element.find('[name=duration]').val();
				ap.DateRecorded	= element.find('[name=dateRecorded]').val();
				ap.Deprecated	= element.find('[name=deprecated]').is(':checked');

				return ap;
			},
			//#endregion
		}
	);
	//#endregion
}

interface JQueryElizaNamespace
{
	audioPane(options?: Widget.AudioPane.Options, element?: JQuery): Widget.AudioPane.Widget;
}

interface JQuery
{
	audioPane(...args: any[]):		any;
}

