namespace Dialogs
{
	//#region edit
	export function editDefinition(definition: Definitions.Definition, pageState: PageStateProxy):	JQueryPromise<Definitions.Definition>
	{
		return $.Deferred<Definitions.Definition>(function(defer)
		{
			let application		= pageState.application;
			let originalName	= definition.Name === null ? null : definition.Name.toLowerCase();

			function formattingSeparator(): JQuery
			{
				return $('<tr>').addClass('formatSeparator').append($('<td colSpan="99">').append($('<hr>')));
			}
			//#region outputFormatting
			function outputFormatting(form: JQuery): JQuery[]
			{
				// this can be called mid-change of definition type, where the definition variable
				// reflects the last state. For supportsFormattingAndPresentation, we need the new state.
				// However, for creating these fields, we need the last state.

				let latestDef = fetch(form);
				if(Definitions.supportsFormattingAndPresentation(latestDef, pageState.application))
				{
					let sof = Definitions.toStringOutputFormatting(definition);
					if(!sof) // type change from non-SOF
						sof = { Formatting: null, Presentation: null };

			return	[
						//#region Formatting
						UI.Form.row
						(
							{
								label:			'Formatting',
								columns:
								[
									UI.Field.select
									(	sof.Formatting,
										{
											name:			'formatting',
											values:			$.extend({ [String.empty]: 'None' }, Definitions.formattingLegend),
											title:			'Formatting',
											placeholder:	'Formatting'
										}
									)
								]
							}
						),
						//#endregion
						//#region Presentation
						UI.Form.row
						(
							{
								label:			'Presentation',
								columns:
								[
									UI.Field.select
									(	sof.Presentation,
										{
											name:			'presentation',
											values:			$.extend({ [String.empty]: 'None' }, Definitions.presentationLegend),
											title:			'Presentation',
											placeholder:	'Presentation'
										}
									)
								]
							}
						)
						//#endregion
					];
				}
				else
					return null;
			}
			//#endregion
			//#region speakable
			function speakable(speakable: Definitions.ISpeakable, required: boolean) : JQuery[]
			{
				if(application instanceof Applications.SpeechApplication)
				{
					let choices	= _.fromPairs(_.sortBy(_.toPairs(Definitions.spokenAsChoices), (kv) => kv[1]));
					if(!required)	choices = $.extend( { [String.empty]: '[Recorded]' }, choices);

			return	[
						//#region SpokenAs
						UI.Form.row
						(
							{
								label:			'Spoken As',
								columns:
								[
									UI.Field.select
									(	speakable.SpokenAs,
										{
											name:			'spokenAs',
											required:		required,
											values:			choices,
											title:			'Spoken As',
											placeholder:	'Spoken As',
											change:			function()
											{
												var sacp	= $(this).closest('.form').find('[name=spokenAsCustomPath]');
												var custom	= $(this).val() === 'Custom';

												sacp.UIcontrol_text('option', 'required', custom).UIcontrol_text('validate');
												sacp.closest('.row').toggle(custom);
											}
										}
									)
								]
							}
						),
						//#endregion
						//#region SpokenAsCustomPath
						UI.Form.row
						(
							{
								label:			'Path to files',
								columns:
								[
									UI.Field.text
									(	speakable.SpokenAsCustomPath,
										{
											name:			'spokenAsCustomPath',
											title:			'Path to files',
											placeholder:	'Path to files',
											required:		false
										}
									)
								]
							}
						).toggle(speakable.SpokenAs === 'Custom'),
						//#endregion
						//#region SpokenAsCustomPath
						UI.Form.row
						(
							{
								label:			'Suppress Validity Check',
								columns:
								[
									UI.Field.checkbox
									(	speakable.SuppressCheck,
										{
											name:			'suppressCheck',
										}
									)
								]
							}
						)
						//#endregion
					];
				}
				else
					return null;
			}
			//#endregion
			//#region retreiveFrom
			function retrieveFrom(retrievable: Definitions.RetrievableDefinition) : JQuery[]
			{
		return	[
					//#region RetrieveFrom
					UI.Form.row
					(
						{
							label:			'Retrieve From',
							columns:
							[
								UI.Field.select
								(	retrievable.RetrieveFrom,
									{
										name:			'retrieveFrom',
										required:		false,
										values:			Definitions.retrieveFromEdit,
										title:			'Retrieve From',
										placeholder:	'Retrieve From',
										change: function()
										{
											let isInternal = $(this).val() === 'Internal';
											let iv = $(this).closest('.form').find('[name=internalValue]');

											iv.closest('.row').toggle(isInternal);
											iv.UIcontrol_text('validate');
										}
									}
								)
							]
						}
					),
					//#endregion
				];
			}
			//#endregion
			//#region internalValue
			function internalValue(retrievable: Definitions.RetrievableDefinition) : JQuery[]
			{
		return	[
					//#region InternalValue
					UI.Form.row
					(
						{
							label:			'Initial value',
							columns:
							[
								UI.Field.text
								(	retrievable.InternalValue,
									{
										name:			'internalValue',
										required:		false,
										title:			'Use this as the initial value',
										placeholder:	'Use this as the initial value',
										validator:		function(control)
										{
											let isInternal	= control.closest('.form').find('[name=retrieveFrom]').val() === 'Internal';
											let name		= control.val().trim();

											if(name)
											{
												let valueOptions = control.closest('.ui-dialog').find('[name=valueOptions]').val() as string[];
												if(valueOptions)
												{
													for (let i = 0; i < valueOptions.length; i++)
													{
														if(name === valueOptions[i])	// always case sensitive match
															return null;
													}
													return 'Initial Value must match one of the Value Options';
												}
											}
											else
												return null;
										}
									}
								)
							]
						}
					).toggle(retrievable.RetrieveFrom === 'Internal')
					//#endregion
				];
			}
			//#endregion
			//#region datatype
			function dataTypeField(definition: Definitions.Definition): JQuery[]
			{
				return [
					UI.Form.row
					(
						{
							label: 'Data Type',
							columns:
							[
								UI.Field.select(definition.DataType,
									{
										name: 'dataType',
										title: 'Data Type',
										placeholder: 'Data Type',
										values: Definitions.usableDataTypes
									}
								)
							]
						}
					)
				];
			}
			//#endregion
			//#region getMappings
			function getMappings(alternation: Definitions.Alternation) : StringDictionary<string>
			{
				let mappings	= {} as StringDictionary<string>;

				if(!_.isNil(alternation.VariableName))
				{
					let variable	= application.Definitions[alternation.VariableName.toLowerCase()];

					if(variable && variable instanceof Definitions.Variable)
					{
						_.each
						(	variable.ValueOptions,
							function(key)
							{
								if(alternation.Mappings && key in alternation.Mappings)
									mappings[key] = alternation.Mappings[key];
								else
									mappings[key] = null;
							}
						);
					}
				}

				return mappings;
			}
			//#endregion
			//#region fetch
			function fetch(form: JQuery) : Definitions.Definition
			{
				let name		= form.find('[name=name]').val();
				let type		= form.find('[name=type]').val();
				let object		= { ID: definition.ID || Guid.newGuid(), Name: name };

				switch(type)
				{
					//#region Alternation
					case 'Alternation':
					{
						object['VariableName']			= form.find('[name=variableName]').val();
						object['Mappings']				= form.find('[name=mappings]').val();
						object['Formatting']			= form.find('[name=formatting]').val();
						object['Presentation']			= form.find('[name=presentation]').val();
						object['SpokenAs']				= form.find('[name=spokenAs]').val();
						object['SpokenAsCustomPath']	= form.find('[name=spokenAsCustomPath]').val();
						object['SuppressCheck']			= form.find('[name=suppressCheck]').is(':checked');
						break;
					}
					//#endregion
					//#region Constant
					case 'Constant':
					{
						object['Value']					= form.find('[name=value]').val();
						object['Formatting']			= form.find('[name=formatting]').val();
						object['Presentation']			= form.find('[name=presentation]').val();
						object['SpokenAs']				= form.find('[name=spokenAs]').val();
						object['SpokenAsCustomPath']	= form.find('[name=spokenAsCustomPath]').val();
						object['SuppressCheck']			= form.find('[name=suppressCheck]').is(':checked');
						break;
					}
					//#endregion
					//#region DefinitionList
					case 'DefinitionList':
					{
						object['Definitions']			= form.find('[name=definitions]').val();
						object['Coordinator']			= form.find('[name=coordinator]').val();
						break;
					}
					//#endregion
					//#region Parameter
					case 'Parameter':
					{
						object['SpokenAs']				= form.find('[name=spokenAs]').val();
						object['SpokenAsCustomPath']	= form.find('[name=spokenAsCustomPath]').val();
						object['RetrieveFrom']			= form.find('[name=retrieveFrom]').val();
						object['InternalValue']			= form.find('[name=internalValue]').val();
						object['DataType']				= form.find('[name=dataType]').val();
						object['Formatting']			= form.find('[name=formatting]').val();
						object['Presentation']			= form.find('[name=presentation]').val();
						object['SuppressCheck']			= form.find('[name=suppressCheck]').is(':checked');

						if(application instanceof Applications.SmsApplication)
							object['Size']				= form.find('[name=size]').val();
						else
							object['Size']				= 0;
						break;
					}
					//#endregion
					//#region synthesized
					case 'Synthesized':
					{
						object['SynthesisType']			= form.find('[name=synthesisType]').val();
						object['Duration']				= form.find('[name=duration]').val();
						object['Frequency']				= form.find('[name=frequency]').val();
						object['Tones']					= form.find('[name=tones]').val();
						break;
					}
					//#endregion
					//#region schedule
					case 'Schedule':
					{
						object['GMTTimeShift']			= form.find('[name=gmtTimeShift]').val();
						object['GMTSourceDefinition']	= form.find('[name=gmtSelector]:checked').val() === 'Definitions' ? form.find('[name=gmtSourceDefinition]').val() : null;
						object['Ranges']				= form.find('[name=ranges]').val();
						break;
					}
					//#endregion
					//#region variable
					case 'Variable':
					{
						object['RetrieveFrom']			= form.find('[name=retrieveFrom]').val();
						object['InternalValue']			= form.find('[name=internalValue]').val();
						object['ValueOptions']			= form.find('[name=valueOptions]').val();
						object['Formatting']			= form.find('[name=formatting]').val();
						object['Presentation']			= form.find('[name=presentation]').val();
						object['SpokenAs']				= form.find('[name=spokenAs]').val();
						object['SpokenAsCustomPath']	= form.find('[name=spokenAsCustomPath]').val();
						object['SuppressCheck']			= form.find('[name=suppressCheck]').is(':checked');
						break;
					}
					//#endregion
				}

				if('RetrieveFrom' in object)
				{
					if(object['RetrieveFrom'] !== 'Internal')
						delete object['InternalValue'];
				}

				if('Formatting' in object)
				{
					if(Object.isNullUndefinedOrWhitespace(object['Formatting']))
						object['Formatting'] = null;
				}

				if('Presentation' in object)
				{
					if(Object.isNullUndefinedOrWhitespace(object['Presentation']))
						object['Presentation'] = null;
				}

				if('SpokenAs' in object)
				{
					if(Object.isNullUndefinedOrWhitespace(object['SpokenAs']))
						object['SpokenAs'] = null;

					if(object['SpokenAs'] !== 'Custom')
						object['SpokenAsCustomPath'] = null;
				}

				object['$type']	= type.toCapitalCase();

				return Definitions.deserialize(object);
			}
			//#endregion

			Dialogs.form
			(
				{
					dialogClass:	'editDefinition',
					title:			'Edit Definition',
					//#region form
					form:
					{
						columnWidth:		400,
						rows:
						[
							//#region Name
							{
								label:			'Name',
								columns:
								[
									UI.Field.text
									(	definition.Name,
										{
											name:			'name',
											required:		true,
											title:			'Name',
											placeholder:	'Name',
											validator:		function(control)
											{
												let name	= control.val().toLowerCase();

												if(name !== originalName && (name in application.Definitions))
													return 'Definition already exists';
												else
													return null;
											},
											change:			function(event)
											{
												if(originalName)
												{
													let autoRenameEl = $(event.target).closest('.ui-dialog').find('.buttonpane-checkboxcontainer');
													if(autoRenameEl.length)
													{
														if($(event.target).closest('.ui-dialog').find('[name=name]').val() === originalName)
															autoRenameEl.hide();
														else
															autoRenameEl.css('display', '');
													}
												}
											}

										}
									)
								]
							},
							//#endregion
							//#region Type
							{
								label:			'Type',
								columns:
								[
									UI.Field.select
									(	definition.$type,
										{
											name:			'type',
											required:		true,
											values:			Definitions.getDefinitionTypes(application),
											title:			'Type',
											placeholder:	'Type',
											//#region change
											change:			function()
											{
												let definitionType = $(this).val();
												let tr = $(this).closest('tr');

												while(tr.next().length)
													tr.next().remove();

												switch(definitionType)
												{
													//#region alternation
													case 'Alternation':
													{
														let	alternation	= definition as Definitions.Alternation;

														tr.after
														(
															//#region Variable Name
															UI.Form.row
															(
																{
																	label:			'Variable Name',
																	columns:
																	[
																		UI.Field.select
																		(	alternation.VariableName,
																			{
																				name:			'variableName',
																				required:		true,
																				values:			application.getVariables(),
																				title:			'Variable Name',
																				placeholder:	'Variable Name',
																				//#region change
																				change:			function()
																				{
																					let alt = new Definitions.Alternation($.extend(alternation, { VariableName: $(this).val() } ));
																					$('.editDefinition').find('[name=mappings]').UIcontrol_collection('setValue', getMappings(alt));
																				}
																				//#endregion
																			}
																		)
																	]
																}
															),
															//#endregion
															//#region Mappings
															UI.Form.row
															(
																{
																	label:			'Mappings',
																	columns:
																	[
																		UI.Field.collection
																		(	getMappings(alternation),
																			{
																				name:			'mappings',
																				allowAdd:		false,
																				allowDel:		false,
																				//#region populate
																				populate:			function(key, value)
																				{
																			return	{
																						columns:
																						[
																							//#region key
																							UI.Field.label
																							(	key,
																								{
																									name:			'mappingKey',
																								}
																							),
																							//#endregion
																							//#region value
																							UI.Field.text
																							(	value,
																								{
																									name:			'mappingValue',
																									required:		true,
																									title:			'Value',
																									placeholder:	'Value'
																								}
																							)
																							//#endregion
																						]
																					};
																				},
																				//#endregion
																				//#region fetch
																				fetch:				function(rows)
																				{
																					let	result	= {} as StringDictionary<string>;

																					rows.each
																					(	function()
																						{
																							result[$(this).find('[name=mappingKey]').val()] = $(this).find('[name=mappingValue]').val();
																						}
																					);

																					return result;
																				},
																				//#endregion
																			}
																		)
																	]
																}
															),
															//#endregion
															formattingSeparator(),
															outputFormatting(tr.closest('.form')),
															speakable(alternation, false)
														)
														;
														break;
													}
													//#endregion alternations
													//#region constant
													case 'Constant':
													{
														let constant	= definition as Definitions.Constant;

														tr.after
														(
															UI.Form.row
															(
																//#region Value
																{
																	label:			'Value',
																	columns:
																	[
																		UI.Field.text
																		(	constant.Value,
																			{
																				name:			'value',
																				required:		true,
																				title:			'Value',
																				placeholder:	'Value'
																			}
																		)
																	]
																}
																//#endregion
															),
															formattingSeparator(),
															outputFormatting(tr.closest('.form')),
															speakable(constant, false)
														);
														break;
													}
													//#endregion
													//#region definitionList
													case 'DefinitionList':
													{
														let	definitionList	= definition as Definitions.DefinitionList;
														let eligible		= [] as string[];
														_.each
														(	application.Definitions,
															function(definition)
															{
																if(definition instanceof Definitions.Parameter)
																	eligible.push(definition.Name);
															}
														);

														tr.after
														(
															//#region Definitions
															UI.Form.row
															(
																{
																	label:			'Definitions',
																	columns:
																	[
																		UI.Field.collection
																		(	definitionList.Definitions || [],
																			{
																				name:			'definitions',
																				minRows:		1,
																				maxRows:		eligible.length,
																				//#region populate
																				populate:			function(key, value)
																				{
																			return	{
																						columns:
																						[
																							UI.Field.select
																							(	value,
																								{
																									name:			'definition',
																									noDuplicates:	true,
																									placeholder:	'Definition',
																									values:			eligible
																								}
																							)
																						]
																					};
																				},
																				//#endregion
																				//#region fetch
																				fetch:				function(rows)
																				{
																					let	result	= [] as string[];

																					rows.each
																					(	function()
																						{
																							result.push($(this).find('[name=definition]').val());
																						}
																					);

																					return result;
																				},
																				//#endregion
																			}
																		)
																	]
																}
															),
															//#endregion
															formattingSeparator(),
															//#region List Presentation
															UI.Form.row
															(
																{
																	label:			'List Presentation',
																	columns:
																	[
																		UI.Field.select
																		(	definitionList.Coordinator || 'None',
																			{
																				name:		'coordinator',
																				values:		Definitions.coordinatorLegend,
																			}
																		)
																	]
																}
															)
															//#endregion
														)
														;
														break;
													}
													//#endregion
													//#region parameter
													case 'Parameter':
													{
														let parameter	= definition as Definitions.Parameter;
														tr.after
														(
															dataTypeField(parameter),
															retrieveFrom(parameter),
															internalValue(parameter),
															application instanceof Applications.SmsApplication
															?
																//#region Maximum Length
																UI.Form.row
																(
																	{
																		label:			'Maximum Length (characters)',
																		columns:
																		[
																			UI.Field.text
																			(	parameter.Size.toString(),
																				{
																					name:				'size',
																					required:			true,
																					title:				'Maximum Length',
																					placeholder:		'Maximum Length',
																					validator:			function(control)
																					{
																						if (!/^[1-9][0-9]*$/.test(control.val()))
																							return 'Maximum Length must be a number';
																						else
																							return null;
																					},
																				}
																			)
																		]
																	}
																)
																//#endregion
															:	null,
															formattingSeparator(),
															outputFormatting(tr.closest('.form')),
															speakable(parameter, true)
														);


														if(application instanceof Applications.SmsApplication)
														{
															if(_.isNil(parameter.Size))
																parameter.Size = 0;
														}

														break;
													}
													//#endregion
													//#region schedule
													case 'Schedule':
													{
														let schedule	= definition as Definitions.Schedule;

														function getGMTTimeShiftElements() : JQuery
														{
															// three rows:
															// 1: radio buttons to select By Offset and From Definition
															// 2: Definition selection with label. Hidden when radiobutton = By Offset
															// 3: Offset selection with label. Label changes depending on the radio button
															//    to identify it as a fallback for when using Definition.
															let usingDefs				= !_.isNil(schedule.GMTSourceDefinition);
															let container				= $('<div>').addClass('gmtContainer');
															let radiosContainer			= $('<div>').addClass('rowContainer');
															let definitionsContainer	= $('<div>').addClass('rowContainer').addClass('definitionContainer');
															if(!usingDefs)
																definitionsContainer.css('display', 'none');
															let offsetByContainer		= $('<div>').addClass('rowContainer').addClass('offsetByContainer');
															let gmtTimeShiftLabel		= $('<span>')
																.addClass('gmtLabel').addClass('timeShiftLabel')
																.html('&nbsp;when Definition cannot supply the value.')
																.toggle(usingDefs);

															let radioOffsets			= $('<input type="radio">')
																.prop('checked',	!usingDefs)
																.attr('name',		'gmtSelector')
																.attr('value',		'Offsets')
																.uniqueId()
																.on
																(	'click',
																	function(evt)
																	{
																		definitionsContainer.css('display', 'none');
																		gmtTimeShiftLabel.hide();
																		gmtDefinitions.definition('option', 'required', false);
																		gmtDefinitions.trigger('validate');
																	}
																);

															let radioOffsetLabel		= $('<label>')
																.addClass('gmtlabel')
																.attr('for', radioOffsets.attr('id'))
																.text('By offset');

															let radioDefinitions		= $('<input type="radio">')
																.prop('checked',	usingDefs)
																.attr('name',		'gmtSelector')
																.attr('value',		'Definitions')
																.uniqueId()
																.on
																(	'click',
																	function(evt)
																	{
																		definitionsContainer.css('display', '');
																		gmtTimeShiftLabel.show();
																		gmtDefinitions.definition('option', 'required', true);
																		gmtDefinitions.trigger('validate');
																	}
																);

															let radioDefinitionLabel = $('<label>')
																	.addClass('gmtlabel')
																	.attr('for', radioDefinitions.attr('id'))
																	.text('From Definition');

															let gmtTimeShift = $('<span name="gmtTimeShift">').dropdown
															(
																{
																	pageState: pageState.proxy,
																	choices: Definitions.gmtTimeShift
																}
															);
															gmtTimeShift.dropdown
															(	'setValue',
																Object.isNullUndefinedOrEmpty(schedule.GMTTimeShift) ? '-05:00:00' : schedule.GMTTimeShift
															);
															let gmtDefinitions = $('<span name="gmtSourceDefinition">').definition
															(
																{
																	pageState:				pageState.proxy,
																	title:					'Definition containing GMT Time Shift',
																	placeholder:			'Definition',
																	limitToChoices:			true,
																	highlightMatch:			'exact',
																	required:				usingDefs,

																	alternation:			false,
																	constant:				false,
																	definitionList:			false,
																	parameter:				true,
																	schedule:				false,
																	synthesized:			false,
																	variable:				true,
																	user:					true,
																	system:					true,
																	question:				false,
																	internal:				true,
																}
															);
															gmtDefinitions.definition('setValue', Object.isNullUndefinedOrEmpty(schedule.GMTSourceDefinition) ? 'User GmtTimeshift' : schedule.GMTSourceDefinition);

															container.append
															(	radiosContainer,
																definitionsContainer,
																offsetByContainer
															);

															radiosContainer.append
															(	radioOffsets,
																radioOffsetLabel,
																radioDefinitions,
																radioDefinitionLabel
															);

															definitionsContainer.append
															(	gmtDefinitions,
																$('<div>').addClass('dropdownToggle').text('q').
																on
																(	'click',
																	function(evt)
																	{
																		evt.stopImmediatePropagation();
																		gmtDefinitions.trigger('focus');
																	}
																)
															);

															offsetByContainer.append
															(	gmtTimeShift,
																$('<div>').addClass('dropdownToggle').text('q').
																on
																(	'click',
																	function(evt)
																	{
																		evt.stopImmediatePropagation();
																		gmtTimeShift.trigger('focus');
																	}
																),
																gmtTimeShiftLabel
															);

															return container;
														}
														tr.after
														(
															//#region GMT Time Shift
															UI.Form.row
															(
																{
																	className:		'gmtRow',
																	label:			'GMT Time Shift',
																	columns:
																	[
																		getGMTTimeShiftElements()
																	]


																}
															),
															//#endregion

															UI.Form.row
															(
																//#region Schedule
																{
																	label:			'Schedule',
																	columns:
																	[
																		UI.Field.collection
																		(	schedule.Ranges || [],
																			{
																				name:			'ranges',
																				minRows:		1,
																				columnWidth:	[ 30,   30,   30,   30,   30,   30,    30,   42,     42		],
																				columnHeading:	[ 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su', 'Start', 'End'	],
																				//#region rowValidator
																				rowValidator:	function(row)
																				{
																					let errorMessage	= null;

																					//#region Make sure at least one day is checked
																					if(!errorMessage)
																					{
																						if
																						(	!(
																								row.find('[name=mo]').prop('checked')	||
																								row.find('[name=tu]').prop('checked')	||
																								row.find('[name=we]').prop('checked')	||
																								row.find('[name=th]').prop('checked')	||
																								row.find('[name=fr]').prop('checked')	||
																								row.find('[name=sa]').prop('checked')	||
																								row.find('[name=su]').prop('checked')
																							)
																						)
																						{
																							errorMessage	= 'You must select at least one weekday';
																						}
																					}
																					//#endregion
																					//#region Make sure the start time is before the end time
																					let st	= row.find('[name=startTime]');
																					let et	= row.find('[name=endTime]');

																					if(!errorMessage && !st.is('[errorID]') && !et.is('[errorID]'))
																					{
																						if(et.val() <= st.val())
																							errorMessage = 'Start Time must be before End Time';
																					}
																					//#endregion
																					if(errorMessage)
																						Errors.set(row, errorMessage);
																					else
																						Errors.clear(row);
																					//#region look for overlapping schedules
																					let table	= row.closest('table');
																					let rows	= table.find('tr.data');
																					let overlap	= false;

																					for(let i = 0; i < rows.length && !overlap; ++i)
																					{
																						let row1		= $(rows[i]);

																						if(row1.is('[errorID]') || row1.find('[errorID]').length === 0)
																						{
																							let st1		= row1.find('[name=startTime]').val();
																							let et1		= row1.find('[name=endTime]').val();

																							for(let j = i+1; j < rows.length; ++j)
																							{
																								let row2		= $(rows[j]);
																								let hasError	= row2.is('[errorID]') || row2.find('[errorID]').length > 0;

																								if(!hasError)
																								{
																									let st2		= row2.find('[name=startTime]').val();
																									let et2		= row2.find('[name=endTime]').val();

																									if
																									(
																										row1.find('[name=mo]').prop('checked') && row2.find('[name=mo]').prop('checked')	||
																										row1.find('[name=tu]').prop('checked') && row2.find('[name=tu]').prop('checked')	||
																										row1.find('[name=we]').prop('checked') && row2.find('[name=we]').prop('checked')	||
																										row1.find('[name=th]').prop('checked') && row2.find('[name=th]').prop('checked')	||
																										row1.find('[name=fr]').prop('checked') && row2.find('[name=fr]').prop('checked')	||
																										row1.find('[name=sa]').prop('checked') && row2.find('[name=sa]').prop('checked')	||
																										row1.find('[name=su]').prop('checked') && row2.find('[name=su]').prop('checked')
																									)
																									{
																										if(st2	>= st1 && st2 < et1 || et2 > st1 && et2 <= et1 || st2 < st1 && et2 > et1)
																										{
																											Errors.set(row2, 'Overlapping Schedules are not allowed', 'warning');
																											overlap = true;
																											break;
																										}
																									}
																								}
																							}
																						}
																					}
																					//#endregion
																				},
																				//#endregion
																				//#region newRow
																				newRow:
																				{
																					DaysOfTheWeek:
																					{
																						Monday:		false,
																						Tuesday:	false,
																						Wednesday:	false,
																						Thursday:	false,
																						Friday:		false,
																						Saturday:	false,
																						Sunday:		false
																					},
																					StartTime:		'08:00:00',
																					EndTime:		'17:00:00'
																				},
																				//#endregion
																				//#region populate
																				populate:		function(i, value)
																				{
																			return	{
																						columns:
																						[
																							//#region Monday
																							UI.Field.checkbox
																							(	value.DaysOfTheWeek.Monday,
																								{
																									name:			'mo',
																									title:			'Monday',
																								}
																							),
																							//#endregion
																							//#region Tuesday
																							UI.Field.checkbox
																							(	value.DaysOfTheWeek.Tuesday,
																								{
																									name:			'tu',
																									title:			'Tuesday',
																								}
																							),
																							//#endregion
																							//#region Wednesday
																							UI.Field.checkbox
																							(	value.DaysOfTheWeek.Wednesday,
																								{
																									name:			'we',
																									title:			'Wednesday',
																								}
																							),
																							//#endregion
																							//#region Thursday
																							UI.Field.checkbox
																							(	value.DaysOfTheWeek.Thursday,
																								{
																									name:			'th',
																									title:			'Thursday',
																								}
																							),
																							//#endregion
																							//#region Friday
																							UI.Field.checkbox
																							(	value.DaysOfTheWeek.Friday,
																								{
																									name:			'fr',
																									label:			'Option'
																								}
																							),
																							//#endregion
																							//#region Saturday
																							UI.Field.checkbox
																							(	value.DaysOfTheWeek.Saturday,
																								{
																									name:			'sa',
																									title:			'Saturday',
																								}
																							),
																							//#endregion
																							//#region Sunday
																							UI.Field.checkbox
																							(	value.DaysOfTheWeek.Sunday,
																								{
																									name:			'su',
																									title:			'Sunday',
																								}
																							),
																							//#endregion
																							//#region Start Time
																							UI.Field.text
																							(	value.StartTime.slice(0, 5),
																								{
																									name:			'startTime',
																									required:		true,
																									title:			'Start Time',
																									placeholder:	'Start Time',
																									pattern:		'([01][0-9]|2[0-3]):[0-5][0-9]'
																								}
																							),
																							//#endregion
																							//#region End Time
																							UI.Field.text
																							(	value.EndTime.slice(0, 5),
																								{
																									name:			'endTime',
																									required:		true,
																									title:			'End Time',
																									placeholder:	'EndTime',
																									pattern:		'([01][0-9]|2[0-3]):[0-5][0-9]'
																								}
																							)
																							//#endregion
																						]
																					};
																				},
																				//#endregion
																				//#region fetch
																				fetch:					function(rows)
																				{
																					let result	= new Array<Definitions.ScheduleRange>();

																					rows.each
																					(	function()
																						{
																							let range	= new Definitions.ScheduleRange();

																							range.DaysOfTheWeek['Monday']		= $(this).find('[name=mo]').prop('checked');
																							range.DaysOfTheWeek['Tuesday']		= $(this).find('[name=tu]').prop('checked');
																							range.DaysOfTheWeek['Wednesday']	= $(this).find('[name=we]').prop('checked');
																							range.DaysOfTheWeek['Thursday']		= $(this).find('[name=th]').prop('checked');
																							range.DaysOfTheWeek['Friday']		= $(this).find('[name=fr]').prop('checked');
																							range.DaysOfTheWeek['Saturday']		= $(this).find('[name=sa]').prop('checked');
																							range.DaysOfTheWeek['Sunday']		= $(this).find('[name=su]').prop('checked');
																							range.StartTime						= $(this).find('[name=startTime]').val() + ':00';
																							range.EndTime						= $(this).find('[name=endTime]').val()   + ':00';
																							result.push(range);
																						}
																					);

																					return result;
																				}
																				//#endregion
																			}
																		)
																	]
																}
																//#endregion
															)
														);
														break;
													}
													//#endregion
													//#region synthesized
													case 'Synthesized':
													{
														let synthesized	= definition as Definitions.Synthesized;

														tr.after
														(
															UI.Form.row
															(
																//#region synthesis type
																{
																	label:			'Synthesis Type',
																	columns:
																	[
																		UI.Field.select
																		(	synthesized.SynthesisType,
																			{
																				name:			'synthesisType',
																				required:		true,
																				values:			Definitions.synthesisType,
																				title:			'Synthesis Type',
																				placeholder:	'Synthesis Type',
																				//#region change
																				change:			function()
																				{
																					let myTR = $(this).closest('tr');

																					//#region remove fields
																					for(;;)
																					{
																						let next = myTR.next();

																						if(next.length === 0) break;
																						next.find('[errorID]').each( function() { Errors.clear($(this)); });
																						next.remove();
																					}
																					//#endregion
																					if($(this).val() === 'Tone' || $(this).val() === 'Silence')
																					{
																						myTR.after
																						(
																							UI.Form.row
																							(
																								//#region Duration
																								{
																									label:			'Duration (milliseconds)',
																									columns:
																									[
																										UI.Field.text
																										(	(synthesized.Duration || ($(this).val() === 'Tone' ? 600 : 1000)).toString(),
																											{
																												name:			'duration',
																												required:		true,
																												placeholder:	'Duration',
																												validator:		function(control)
																												{
																													if(!/^[1-9][0-9]+$/.test(control.val()))
																														return 'Duration must be a number';
																													else
																													if(+control.val() < 100 || +control.val() > 5000)
																														return 'Duration must be between 100 and 5000ms';
																													else
																														return null;
																												}
																											}
																										)
																									]
																								}
																								//#endregion
																							)
																						);
																					}

																					if($(this).val() === 'Tone')
																					{
																						myTR.after
																						(
																							UI.Form.row
																							(
																								//#region Frequency
																								{
																									label:			'Frequency (hZ)',
																									columns:
																									[
																										UI.Field.text
																										(	(synthesized.Frequency || 440).toString(),
																											{
																												name:			'frequency',
																												required:		true,
																												placeholder:	'Frequency',
																												pattern:		'[1-9][0-9]*',
																												validator:		function(control)
																												{
																													if(!/^[1-9][0-9]+$/.test(control.val()))
																														return 'Frequency must be a number';
																													else
																													if(+control.val() < 20 || +control.val() > 20000)
																														return 'Frequency must be between 20 and 20000Hz';
																													else
																														return null;
																												}
																											}
																										)
																									]
																								}
																								//#endregion
																							)
																						);
																					}

																					if($(this).val() === 'DTMF')
																					{
																						myTR.after
																						(
																							UI.Form.row
																							(
																								//#region Frequency
																								{
																									label:			'Tones',
																									columns:
																									[
																										UI.Field.text
																										(	synthesized.Tones,
																											{
																												name:			'tones',
																												required:		true,
																												placeholder:	'Tones',
																												validator:		function(control)
																												{
																													if(!/^[0-9#*]+$/.test(control.val()))
																														return 'DTMF codes must consist of 0-9, # or *';
																													else
																														return null;
																												}
																											}
																										)
																									]
																								}
																								//#endregion
																							)
																						);
																					}
																				}
																				//#endregion
																			}
																		)
																	]
																}
																//#endregion
															)
														);
														//#region trigger update on the synthesis type, so the values will display
														let self = this;

														Delay
														(	function()
															{
																$(self).closest('.editDefinition').find('[name=synthesisType]').trigger('change');
															}
														);
														//#endregion
														break;
													}
													//#endregion
													//#region variable
													case 'Variable':
													{
														let variable	= definition as Definitions.Variable;

														tr.after
														(
															retrieveFrom(variable),
															//#region Value Options
															UI.Form.row
															(
																{
																	label:			'Value Options',
																	columns:
																	[
																		UI.Field.collection
																		(	variable.ValueOptions || [],
																			{
																				name:			'valueOptions',
																				minRows:		1,
																				//#region populate
																				populate:			function(i, value)
																				{
																			return	{
																						columns:
																						[
																							//#region Option
																							UI.Field.text
																							(	value,
																								{
																									name:			'option',
																									required:		true,
																									noDuplicates:	true,
																									title:			'Option',
																									placeholder:	'Option',
																								}
																							)
																							//#endregion
																						]
																					};
																				},
																				//#endregion
																				//#region fetch
																				fetch:				function(rows)
																				{
																					let result	= new Array<string>();

																					rows.each
																					(	function()
																						{
																							result.push($(this).find('[name=option]').val());
																						}
																					);

																					return result;
																				},
																				//#endregion
																			}
																		)
																		.on
																		(	'update',
																			function()
																			{
																				$(this).closest('.form').find('[name=internalValue]').UIcontrol_text('validate');
																			}
																		)
																	]
																}
															),
															//#endregion
															internalValue(variable),
															formattingSeparator(),
															outputFormatting(tr.closest('.form')),
															speakable(variable, false)
														);
														break;
													}
													//#endregion
												}

												tr.trigger('errorChange');
											}
											//#endregion
										}
									)
								]
							}
							//#endregion
						]
					},
					//#endregion
					contentBeforeButtons:	(originalName && (application instanceof Applications.EmailApplication))
											? Dialogs.createCheckboxForButtonPane('Automatically rename all usages of this definition', 'autoRename', true).hide()
											: null
				}
			)
			//#region done
			.done
			(	function(form: any)
				{
					let autoRename	= false;
					if(application instanceof Applications.EmailApplication)
						autoRename = form.closest('.ui-dialog').find('[name=autoRename]').prop('checked');

					defer.resolve(fetch(form), autoRename);
				}
			)
			.fail( defer.reject );
			//#endregion

			$('div.editDefinition [name=type]').trigger('update');
		}).promise();
	}
	//#endregion
}