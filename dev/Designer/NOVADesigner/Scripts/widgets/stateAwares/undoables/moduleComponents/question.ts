namespace Widget.Question
{
	import Value = ModuleComponents.Question;

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:																					Options;

		previousDo:																					Value;
		previousUpdate:																				Value;

		_isValidLabel(current: Value):																boolean;
		_onUpdate(target: JQuery):																	void;
		_updateLabelAndDefinition(previous: Value, current: Value):									void;
		_updateCase(previous: Value, current: Value):												void;
		_updatePardonMe(previous: Value, current: Value):											PromptLists.PromptList;
		_updateDisplayText(previous: Value, current: Value):										string;
		_configureQuestionType():																	void;

		setValue(value: Value):																		JQueryPromise<void>;
		getValue():																					Value;
	}

	//#region _verificationTypes
	let _verificationTypes		=
	{
		'DATEOFBIRTH':			'Date of Birth',
		'YEAR':					'Year',
		'ZIPCODE':				'Zip Code',
		'NUMBER':				'Number',
	};
	//#endregion

	$.widget
	(	'eliza.question',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				'prompts':			true,
				'transform':		true,
				'options':			true,

			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.attr('type',			'question')
				.attr('questionType',	'Normal')
				.append
				(	$('<div class="indicators">')
					.append
					($('<div name="enableDTMF">')
						.text('DTMF')
						.indicator()
					)
					.append
					(	$('<div name="enableAMD">')
						.text('AMD')
						.indicator()
					)
				)
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="hold" class="action">')
							.text('HOLD')
						)
						.append
						(	$('<div name="questionLabel"  severity="error">')
							.questionLabel(	widget._passthroughOptions(	{ title: 'Question Label', placeholder: 'Question Label' } ))
						)
						.append
						(	$('<div name="questionTags">')
							.tags( widget._passthroughOptions( { maxLength: 150 } ))
						)
						.append
						(	$('<div name="questionPrompt">')
							.promptList( widget._passthroughOptions( { required: true, title: 'Prompt', placeholder: 'Prompt' } ))
						)
						.append
						(	$('<div name="displayText">')
							.paragraph(	widget._passthroughOptions( { title: 'Display Text', placeholder: 'Display Text' } ))
						)
						.append
						(	$('<div name="holdPrompt" title="Intro">')
							.promptList( widget._passthroughOptions( { title: 'Hold', placeholder: 'Hold' } ))
						)
						.append
						(	$('<div name="readyPrompt">')
							.promptList( widget._passthroughOptions( { title: 'Ready', placeholder: 'Ready' } ))
						)
						.append
						(	$('<div name="semantics">')
							.semantics( widget._passthroughOptions( { required: true, title: 'Semantics', placeholder: 'Semantics' } ))
						)
						.append
						(	$('<div name="verification">')
							.definition
							(	widget._passthroughOptions
								(
									{	title:			'Verification Variable',
										label:			'Verification Variable',
										placeholder:	'Verification Variable',

										alternation:	false,
										constant:		false,
										definitionList:	false,
										parameter:		true,
										promptBuilder:	true,
										schedule:		false,
										synthesized:	false,
										variable:		false,
										user:			true,
										system:			false,
										question:		false,
										internal:		false,
									}
								)
							)
						)
						.append
						(	$('<div name="verificationType">')
							.dropdown
							(	widget._passthroughOptions
								(
									{
										choices:		_verificationTypes,
										label:			'Verification Type',
										title:			'Verification Type',
										placeHolder:	'Verification Type',
										limitToChoices:		true,
									}
								)
							)
						)
						.append
						(	$('<div name="pardonMes">')
							.UIcontrol_collection
							(	widget._passthroughOptions
								(
									{
										title:				'Pardon Me',
										minRows:			1,
										stripe:				true,
										columnWidth:		1024,
										//#region populate
										populate:			function(key, value)
										{
											var isNormal	= element.attr('questionType') === 'Normal';

									return	{
												columns:
												[
													$('<div name="pardonMe">').toggleClass('unused', !isNormal).promptList( widget._passthroughOptions( { required: isNormal, title: 'Pardon Me', placeholder:	'Pardon me' } ) ).val(value)
												]
											};
										},
										//#endregion
										//#region fetch
										fetch:				function(rows)
										{
											let	result	= [] as PromptLists.PromptList[];

											rows.each
											(	function()
												{
													result.push($(this).find('[name=pardonMe]').val());
												}
											);
											return result;
										},
										//#endregion
									}
								)
							)
						)
					)
				)
				.on('update',	function(event) { if(!element.is(event.target)) widget._onUpdate($(event.target));   })
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				widget._super(readonly);

				content.children('[name=questionLabel]').questionLabel('option', 'readonly', readonly);
				content.children('[name=questionTags]').tags('option', 'readonly', readonly);
				content.children('[name=questionPrompt]').promptList('option', 'readonly', readonly);
				content.children('[name=displayText]').paragraph('option', 'readonly', readonly);
				content.children('[name=holdPrompt]').promptList('option', 'readonly', readonly);
				content.children('[name=readyPrompt]').promptList('option', 'readonly', readonly);
				content.children('[name=semantics]').semantics('option', 'readonly', readonly);
				content.children('[name=verification]').definition('option', 'readonly', readonly);
				content.children('[name=verificationType]').dropdown('option', 'readonly', readonly);
				content.children('[name=pardonMes]').UIcontrol_collection('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(undoable) _setStateValue
			_setStateValue:						function(current, operation, undo)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let previous	= widget.previousUpdate;

				widget.dont
				(	function()
					{
						widget.setValue(current);
						widget._updateLabelAndDefinition(previous, current);
						widget._updateCase(previous, current);
						widget.previousDo		= current;
						widget.previousUpdate	= current;

						widget._configureQuestionType();
					}
				);
			},
			//#endregion
			//#region override(moduleComponent) _passthrougthOptions
			_passthroughOptions:					function(extend?)
			{
				let widget	= <Widget>this;

				return $.extend(widget._super(extend), { redirectDo: widget });
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:						function(target)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let name	= target.attr('name');

				widget.dont
				(	function()
					{
						let previous	= widget.previousUpdate;
						let current		= widget.getValue();

						if(name === 'questionLabel')
						{
							widget._updateLabelAndDefinition(previous, current);
							widget._updateCase(previous, current);
						}
						else
						if(name === 'semantics')
						{
							widget._updateLabelAndDefinition(previous, current);
							widget._updateCase(previous, current);
						}

						widget.previousUpdate	= current;
						widget.previousDo		= current;
					}
				);

				if(name === 'semantics')
					widget._configureQuestionType();
			},
			//#endregion
			//#region _isValidLabel
			_isValidLabel:							function(current)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let label		= current.QuestionLabel;
				let control		= element.find('[name=questionLabel]');
				let pattern		= control.questionLabel('option', 'pattern')	as string;
				let required	= control.questionLabel('option', 'required')	as boolean;
				let prefix		= ModuleComponents.Question.labelPrefix;

				return	(!required			|| label !== String.empty)
				&&		(_.isNil(pattern)	|| new RegExp(`^${pattern}$`).test(label))
				&&		(widget.pageState.page && widget.pageState.page.applicationPage('checkLabel', label, current.ID))
				&&		(_.isNil(prefix)	|| label !== prefix)
				;
			},
			//#endregion
			//#region _updateLabelAndDefinition
			_updateLabelAndDefinition:				function(previous, current)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let module			= options.module();
				let pageState		= widget.pageState;
				let application		= pageState.application;
				let page			= pageState.page;
				let lang			= element.closest('.assembly').attr('lang');
				let previousLabel	= _(application.Labels).findKey(function(v) { return v === current.ID; });

				if(previousLabel && previousLabel !== current.QuestionLabel)
				{
					page.applicationPage('removeDefinition', Definitions.questionPrefix + previousLabel, module.ModuleId);
					page.applicationPage('removeLabel', previousLabel, module.ModuleId);
				}

				if(widget._isValidLabel(current))
				{
					switch(current.QuestionType)
					{
						case 'Normal':
						{
							page.applicationPage('updateDefinition', Definitions.fromQuestion(current.QuestionLabel, current.Semantics, lang), module.ModuleId);
							page.applicationPage('updateLabel', current.QuestionLabel, current.ID, module.ModuleId);
							break;
						}

						case 'OpenEnded':
						{
							page.applicationPage('removeDefinition', Definitions.questionPrefix + current.QuestionLabel, module.ModuleId);
							page.applicationPage('updateLabel', current.QuestionLabel, current.ID, module.ModuleId);
							break;
						}

						case 'Hold':
						{
							page.applicationPage('removeDefinition', application, Definitions.questionPrefix + current.QuestionLabel, module.ModuleId);
							page.applicationPage('removeLabel', current.QuestionLabel, module.ModuleId);
							break;
						}
					}
				}
			},
			//#endregion
			//#region _updateCase
			_updateCase:						function(previous, current)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let application		= widget.pageState.application;
				let nextInserter	= element.next('.inserter');
				let nextComponent	= nextInserter.next('.moduleComponent');

				if(nextComponent.length && nextComponent.attr('type') === 'moduleCase')
				{
					let currentCase	= nextComponent.moduleCase('getValue') as ModuleComponents.ModuleCase;

					if(currentCase.isFromQuestion(previous))
					{
						if(current.Semantics.length && widget._isValidLabel(current))
						{
							nextComponent.moduleCase
							(	'do',
								() => nextComponent.moduleCase('setValue', ModuleComponents.ModuleCase.fromQuestion(current))
							);
						}
						else
						{
							nextComponent.moduleCase('remove');
						}
					}
					else
						nextComponent.moduleCase('validate');
				}
				else
				{
					if(current.Semantics.length && widget._isValidLabel(current))
					{
						nextInserter.inserter('insertBefore', ModuleComponents.ModuleCase.fromQuestion(current));
					}
				}
			},
			//#endregion
			//#region _updatePardonMe
			_updatePardonMe:					function(previous, current)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let lang	= element.closest('.assembly').attr('lang');

				let pm				= element.find('[name=pardonMes]');
				let oldPardonMe		= PromptLists.pardonMe(previous.QuestionPrompt,	previous.Semantics,	lang);
				let newPardonMe		= PromptLists.pardonMe(current.QuestionPrompt,	current.Semantics,	lang);
				let curPardonMes	= pm.UIcontrol_collection('getValue') as PromptLists.PromptList[];
				let curPardonMe		= curPardonMes[0];

				if(_.isNil(curPardonMe) || curPardonMe.isEmpty() || curPardonMe.getText() === oldPardonMe.getText())
				{
					if(_.isNil(curPardonMes))
						curPardonMes	= [ newPardonMe ];
					else
						curPardonMes[0]	= newPardonMe;

					pm.UIcontrol_collection('setValue', curPardonMes);
					return newPardonMe;
				}
				else
					return curPardonMe;
			},
			//#endregion
			//#region _updateDisplayText
			_updateDisplayText:					function(previous, current)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let dt				= element.find('[name=displayText]');
				let oldDisplayText	= previous.QuestionPrompt.getText().replace(/\[|\]/g, String.empty);
				let newDisplayText	= current.QuestionPrompt.getText().replace(/\[|\]/g, String.empty);
				let curDisplayText	= dt.paragraph('getValue');

				if(_.isNil(previous.DisplayText) || previous.DisplayText === String.empty || curDisplayText === oldDisplayText)
				{
					dt.paragraph('setValue', newDisplayText);
					return newDisplayText;
				}
				else
					return oldDisplayText;
			},
			//#endregion
			//#region _configureQuestionType
			_configureQuestionType:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				switch(element.attr('questionType'))
				{
					case 'Normal':
					{
						content.children('[name=questionLabel]').questionLabel('option', 'required', true);
						content.children('[name=questionPrompt]').promptList('option', 'required', true).removeClass('unused');
						content.children('[name=holdPrompt]').promptList('option', 'required', false).addClass('unused');
						content.children('[name=readyPrompt]').promptList('option', 'required', false).addClass('unused');
						content.find('[name=pardonMe]').each(function() { $(this).promptList('option', 'required', true).removeClass('unused'); });
						content.children('[name=semantics]').semantics('option', 'required', true);

						let semantics	= content.children('[name=semantics]').semantics('getValue') as Array<string>;
						if(semantics.length == 2 && semantics.includes('PASSED') && semantics.includes('FAILED'))
						{
							element.addClass('pass-fail');
							content.children('[name=pardonMes]').UIcontrol_collection('option', 'minRows', 2);
							content.children('[name=verification]').definition('option', 'required', true);
							content.children('[name=verificationType]').dropdown('option', 'required', true);
						}
						else
						{
							element.removeClass('pass-fail');
							content.children('[name=pardonMes]').UIcontrol_collection('option', 'minRows', 1);
							content.children('[name=verification]').definition('option', 'required', false);
							content.children('[name=verificationType]').dropdown('option', 'required', false);
						}

						widget._setOption('options', true);
						break;
					}

					case 'OpenEnded':
					{
						content.children('[name=questionLabel]').questionLabel('option', 'required', true);
						content.children('[name=questionPrompt]').promptList('option', 'required', true).removeClass('unused');
						content.children('[name=holdPrompt]').promptList('option', 'required', false).addClass('unused');
						content.children('[name=readyPrompt]').promptList('option', 'required', false).addClass('unused');
						content.find('[name=pardonMe]').each(function() { $(this).promptList('option', 'required', false).addClass('unused'); });
						content.children('[name=semantics]').semantics('option', 'required', false);
						content.children('[name=verification]').definition('option', 'required', false);
						content.children('[name=verificationType]').dropdown('option', 'required', false);
						content.children('[name=pardonMes]').UIcontrol_collection('option', 'minRows', 0);

						widget._setOption('options', false);
						break;
					}

					case 'Hold':
					{
						content.children('[name=questionLabel]').questionLabel('option', 'required', false);
						content.children('[name=questionPrompt]').promptList('option', 'required', true).removeClass('unused');
						content.children('[name=holdPrompt]').promptList('option', 'required', false).removeClass('unused');
						content.children('[name=readyPrompt]').promptList('option', 'required', false).removeClass('unused');
						content.find('[name=pardonMe]').each(function() { $(this).promptList('option', 'required', false).addClass('unused'); });
						content.children('[name=semantics]').semantics('option', 'required', false);
						content.children('[name=verification]').definition('option', 'required', false);
						content.children('[name=verificationType]').dropdown('option', 'required', false);
						content.children('[name=pardonMes]').UIcontrol_collection('option', 'minRows', 0);

						widget._setOption('options', true);
						break;
					}
				}

				widget.validate();
			},
			//#endregion
			//#region override(undoable) redirectedDo
			redirectedDo:				function(target, operation, execute)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.do
				(	operation,
					function()
					{
						let name		= target.element.attr('name');
						let previous	= _.clone(widget.previousDo);
						execute();
						let	current		= widget.getValue();

						if ((operation === 'do') && !previous.QuestionPrompt.IsMarked)
						{
							if(name === 'questionPrompt')
							{
								widget._updatePardonMe(previous, current);
								widget._updateDisplayText(previous, current);
							}
							else
							if(name === 'semantics')
							{
								widget._updatePardonMe(previous, current);
							}
						}

						widget.previousDo	= current;
					}
				);
			},
			//#endregion
			//#region overrride(moduleComponent) inserted
			inserted:					function()
			{
				let widget	= <Widget>this;
				widget.validate();
			},
			//#endregion
			//#region override(undoable) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				content.children('[name=questionLabel]').questionLabel('validate');
				content.children('[name=questionTags]').tags('validate');
				content.children('[name=questionPrompt]').promptList('validate');
				content.children('[name=displayText]').paragraph('validate');
				content.children('[name=holdPrompt]').promptList('validate');
				content.children('[name=readyPrompt]').promptList('validate');
				content.children('[name=semantics]').semantics('validate');
				content.children('[name=verification]').definition('validate');
				content.children('[name=verificationType]').dropdown('validate');
				content.children('[name=pardonMes]').UIcontrol_collection('validate');
				content.find('[name=pardonMe]').promptList('validate');

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(moduleComponent) remove
			remove:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let next	= element.next('.inserter').next('.moduleComponent');

				widget._super();

				if(next.length && next.attr('type') === 'moduleCase')
					next.moduleCase('validate');
			},
			//#endregion
			//#region override(moduleComponent) transformMenu
			transformMenu:				function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let questionType	= <ModuleComponents.QuestionType>element.attr('questionType');

		return	[
					{	icon:		'eliza-icon-question',
						text:		'to Normal Question',
						separator:	false,
						enabled:	questionType !== 'Normal',
						onClick:	function()
						{
							widget.do
							(	function()
								{
									element.attr('questionType', 'Normal');
									let q = widget.getValue();	// removes properties that are not supported by the new type
									widget.setValue(q);
									widget._configureQuestionType();

									let	questionLabel	= element.find('[name=questionLabel]');
									if(!questionLabel.is('[errorID]'))
									{
										let moduleID:	number						= options.module().ModuleId;
										let ID:			string						= widget.pageState.stripPrefix(element.prop('id'));
										let label:		string						= questionLabel.questionLabel('getValue');
										let semantics:	Array<string>				= element.find('[name=semantics]').semantics('getValue');
										let lang:		string						= element.closest('.assembly').attr('lang');

										widget.pageState.page.applicationPage('updateDefinition',	Definitions.fromQuestion(label, semantics, lang), moduleID);
										widget.pageState.page.applicationPage('updateLabel',		label, ID, moduleID);
									}
								}
							);
							element.trigger('update');
						}
					},
					{	icon:		'eliza-icon-recorded',
						text:		'to Open Ended Question',
						separator:	false,
						enabled:	questionType !== 'OpenEnded',
						onClick:	function()
						{
							widget.do
							(	function()
								{
									element.attr('questionType', 'OpenEnded');
									let q = widget.getValue();	// removes properties that are not supported by the new type
									widget.setValue(q);
									widget._configureQuestionType();

									let	questionLabel	= element.find('[name=questionLabel]');
									if(!questionLabel.is('[errorID]'))
									{
										let moduleID:	number	= options.module().ModuleId;
										let ID:			string	= widget.pageState.stripPrefix(element.prop('id'));
										let label:		string	= questionLabel.questionLabel('getValue');

										widget.pageState.page.applicationPage('removeDefinition',	Definitions.questionPrefix + label, moduleID);
										widget.pageState.page.applicationPage('updateLabel',		label, ID, moduleID);
									}
								}
							);
							element.trigger('update');
						}
					},
					{	icon:		'eliza-icon-hold',
						text:		'to Hold',
						separator:	false,
						enabled:	questionType !== 'Hold',
						onClick:	function()
						{
							widget.do
							(	function()
								{
									element.attr('questionType', 'Hold');
									let q = widget.getValue();	// removes properties that are not supported by the new type
									widget.setValue(q);
									widget._configureQuestionType();

									let	questionLabel	= element.find('[name=questionLabel]');
									if(!questionLabel.is('[errorID]'))
									{
										let moduleID:	number	= options.module().ModuleId;
										let ID:			string	= widget.pageState.stripPrefix(element.prop('id'));
										let label:		string	= questionLabel.questionLabel('getValue');

										widget.pageState.page.applicationPage('removeDefinition',	Definitions.questionPrefix + label, moduleID);
										widget.pageState.page.applicationPage('removeLabel',		label, moduleID);
									}
								}
							);
							element.trigger('update');
						}
					},
				];
			},
			//#endregion
			//#region override(moduleComponent) optionsDialog
			optionsDialog:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let indicat	= element.children('.indicators');

				switch(element.attr('questionType'))
				{
					case 'Normal':
					{
						if (widget.isEditable)
						Dialogs.form
						(
							{
								title:		element.find('[name=questionLabel]').val().toUpperCase(),
								form:
								{
									labelWidth:		400,
									columnWidth:	50,
									rows:
									[
										{
											label: 'DTMF (Dual Tone Multi-Frequency [a.k.a Touchtone])',
											columns:
											[
												UI.Field.checkbox
													(indicat.children('[name=enableDTMF]').val(),
													{
														name: 'enableDTMF',
													}
													)
											]
										},
										{
											label:		'[Obsolete] AMD (Answering Machine Detection)',
											columns:
											[
												UI.Field.checkbox
												(	indicat.children('[name=enableAMD]').val(),
													{
														name:		'enableAMD',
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
								if (widget.isEditable)
								{
									indicat.children('[name=enableAMD]').val(form.find('[name=enableAMD]').prop('checked'));
									indicat.children('[name=enableDTMF]').val(form.find('[name=enableDTMF]').prop('checked'));
									element.closest('.pane').pane('option', 'dirty', true);
								}
							}
						);
						break;
					}

					case 'Hold':
					{
						Dialogs.form
						(
							{
								title:		'Hold',
								form:
								{
									labelWidth:		300,
									columnWidth:	150,
									rows:
									[
										{
											label:		'Loop Timeout (seconds)',
											columns:
											[
												$('<p name="loopTimeout" placeholder="Loop Timeout">')
												.inputEditor
												(
													{
														type:		'integer',
														min:		5,
														max:		1800,
														required:	true,
														pageState:	widget.pageState.proxy
													}
												 )
												.on
												(	'update',
													function()
													{
														$(this).closest('.pane').find('[name=maxTimeout]')
														.inputEditor('option', 'min', $(this).val()).inputEditor('validate');
													}
												)
												.val(element.data('loopTimeout'))
											]
										},
										{
											label:		'Max Timeout (seconds)',
											columns:
											[
												$('<p name="maxTimeout" placeholder="Max Timeout">')
												.inputEditor
												(
													{
														type:		'integer',
														min:		element.data('loopTimeout'),
														max:		1800,
														required:	true,
														pageState:	widget.pageState.proxy
													}
												 )
												.val(element.data('maxTimeout'))
											]
										}
									]
								}
							}
						)
						.done
						(	function(form)
							{
								if (widget.isEditable)
								{
									element.data('loopTimeout', form.find('[name=loopTimeout]').val());
									element.data('maxTimeout', form.find('[name=maxTimeout]').val());
									element.closest('.pane').pane('option', 'dirty', true);
								}
							}
						);

						break;
					}
				}
			},
			//#endregion
			//#region override(moduleComponent) setValue
			setValue:							function(question)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let indicat	= element.children('.indicators');
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(question instanceof ModuleComponents.Question)
					{
						widget._super(question)
						.done
						(	function()
							{
								element
								.data('loopTimeout',	question.LoopTimeout)
								.data('maxTimeout',		question.MaxTimeout)
								.attr('questionType',	question.QuestionType)
								;

								$.when
								(	indicat.children('[name=enableAMD]').indicator('setValue', question.EnableAMD),
									indicat.children('[name=enableDTMF]').indicator('setValue', question.EnableDTMF),
									content.children('[name=questionLabel]').questionLabel('setValue', question.QuestionLabel),
									content.children('[name=questionTags]').tags('setValue', question.QuestionTags),
									content.children('[name=questionPrompt]').promptList('setValue', question.QuestionPrompt),
									content.children('[name=displayText]').paragraph('setValue', question.DisplayText),
									content.children('[name=holdPrompt]').promptList('setValue', question.HoldPrompt),
									content.children('[name=readyPrompt]').promptList('setValue', question.ReadyPrompt),
									content.children('[name=semantics]').semantics('option', 'language', options.language).semantics('setValue', question.Semantics),
									content.children('[name=pardonMes]').UIcontrol_collection('setValue', question.PardonMes),
									content.children('[name=verification]').definition('setValue', question.Verification),
									content.children('[name=verificationType]').dropdown('setValue', question.VerificationType)
								)
								.done
								(	function()
									{
										widget.previousUpdate	= question;
										widget.previousDo		= question;
										widget._configureQuestionType();
										widget._checkIsEditable(false, true);
										defer.resolve();
									}
								);
							}
						)
						.fail(defer.reject)
						;
					}
					else
						throw new TypeError('setValue must be called with a Question object');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let indicat		= element.children('.indicators');
				let content		= widget._content();
				let question	= new ModuleComponents.Question(widget._super());

			// Note: While its common to capture all fields, regardless of their visibility to the user,
			// that creates validation issues here. If the user had invalid content in a field,
			// then transformed to a question type that didn't support the field, the same error would still be shown.
			// This ensures that only suitable fields are stored.
				question.LoopTimeout		= +element.data('loopTimeout');
				question.MaxTimeout			= +element.data('maxTimeout');
				question.QuestionType		= <ModuleComponents.QuestionType>element.attr('questionType');
				question.QuestionTags		= content.children('[name=questionTags]').tags('getValue');
				question.EnableAMD			= indicat.children('[name=enableAMD]').indicator('getValue');
				question.EnableDTMF			= indicat.children('[name=enableDTMF]').indicator('getValue');
				question.DisplayText		= content.children('[name=displayText]').paragraph('getValue');
				question.QuestionPrompt		= content.children('[name=questionPrompt]').promptList('getValue');

				switch (question.QuestionType)
				{
					case 'Normal':
					{
						question.QuestionLabel		= content.children('[name=questionLabel]').questionLabel('getValue');
						question.Semantics			= content.children('[name=semantics]').semantics('getValue');
						question.PardonMes			= content.children('[name=pardonMes]').UIcontrol_collection('getValue');
						question.Verification		= content.children('[name=verification]').definition('getValue');
						question.VerificationType	= content.children('[name=verificationType]').dropdown('getValue');
						break;
					}

					case 'OpenEnded':
					{
						question.QuestionLabel		= content.children('[name=questionLabel]').questionLabel('getValue');
						break;
					}

					case 'Hold':
					{
						question.HoldPrompt			= content.children('[name=holdPrompt]').promptList('getValue');
						question.ReadyPrompt		= content.children('[name=readyPrompt]').promptList('getValue');
						break;
					}
				}

				return question;
			},
			//#endregion
		}
	);
}

interface JQuery
{
	question:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'module'):						() => Modules.Module;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.Question;
		//(command: 'value',		value: ModuleComponents.Question):			JQuery;
		(...args: any[]): any;
	}
}

interface JQueryElizaNamespace
{
	question: JQueryUI.Widget;
}

