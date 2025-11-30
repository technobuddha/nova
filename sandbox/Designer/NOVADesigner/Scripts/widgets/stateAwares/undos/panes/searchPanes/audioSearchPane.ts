namespace Widget.AudioSearchPane
{
	const _itemsPerPage	= 10;

	export interface Options		extends Widget.SearchPane.Options
	{
	}

	export interface Widget			extends Widget.SearchPane.Widget
	{
		options:																									Options;
		_preparingEdit: boolean;
	}

	$.widget
	(	'eliza.audioSearchPane',
		$.eliza.searchPane,
		//<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Audio Search',
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget._preparingEdit = false;

				element
				.addClass('audioSearchPane')
				;
			},
			//#endregion
			//#region override(searchPane) _clear
			_clear:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('input[name=toDate]').datepicker('option', 'minDate', null);
				element.find('input[name=fromDate]').datepicker('option', 'maxDate', null);
				element.find('input[name=fromDuration],input[name=toDuration]').timepicker('option', 'minTime', new Date(0)).timepicker('option', 'maxTime', new Date(300000));

				widget._super();
			},
			//#endregion _clear
			//#region override(searchPane) _criteriaForm
			_criteriaForm:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	$('<table>')
				.append
				(	$('<colgroup>')
					.append
					(	$('<col>'),
						$('<col>'),
						$('<col>'),
						$('<col>')
					)
				)
				.append
				(	$('<tbody>')
					.append
					(	$('<tr>')
						.append($('<td>').text('Prompt Text:'))
						.append
						(	$('<td>').attr('colspan', '3')
							.append
							(	$('<select>').addClass('field zeroable').attr('name', 'searchType')
								.append($('<option>').attr('value', 0).text('Contains'))
								.append($('<option>').attr('value', 1).text('Full Text'))
								.append($('<option>').attr('value', 2).text('Begins With'))
								.append($('<option>').attr('value', 3).text('Ends Width'))
							)
							.append($('<input>').attr('type', 'text').addClass('field clearable').attr('name', 'promptText').attr('placeholder', 'Prompt Text'))
						),
						$('<tr>')
						.append
						(	$('<td>').text('Voice Talent:'),
							$('<td>')
							.append
							(	$('<select name="voiceTalent" required="required" class="field clearable">')
								.append
								(	$('<option value="" selected="selected">').text('Voice Talent'),
									_.map(_.sortBy(VoiceTalents.data, (v) => v.Name.toLowerCase()), (voiceTalent) => $('<option>').attr('value', voiceTalent.Name).css('color', 'black').text(voiceTalent.Name))
								),
								$('<select name="gender" required="required" class="field clearable">')
								.append
								(	$('<option value="" selected="selected">').text('Gender'),
									_.map(_.sortBy(Genders.data, (g) => g.Name.toLowerCase()), (gender) => $('<option>').attr('value', gender.Name).css('color', 'black').text(gender.Name))
								),
								$('<select name="language" required="required" class="field clearable">')
								.append
								(	$('<option value="" selected="selected">').text('Language'),
									_.map(_.sortBy(Languages.data, (l) => l.Name.toLowerCase()), (lang) => $('<option>').attr('value', lang.Name).css('color', 'black').text(lang.Name))
								)
							),
							$('<td>').text('Tags:'),
							$('<td>')
							.append($('<input placeholder="Tags">').attr('type', 'text').addClass('field clearable').attr('name', 'tags'))
						),
						$('<tr class="complex">')
						.append
						(	$('<td>').text('Notes:'),
							$('<td>')
							.append($('<input placeholder="Notes">').attr('type', 'text').addClass('field clearable').attr('name', 'notes')),
							$('<td>').text('Deprecated'),
							$('<td>')
							.append
							(	$('<select>').addClass('field falseable').attr('name', 'deprecated').attr('placeholder', 'Deprecated')
								.append($('<option>').attr('value', ''))
								.append($('<option>').attr('value', 'true').text('Yes'))
								.append($('<option>').attr('value', 'false').attr('selected', 'selected').text('No'))
							)

						)
					)
					.append
					(	$('<tr class="complex">')
						.append
						(	$('<td>').text('Duration:'),
							$('<td>')
							.append
							(	$('<input>').attr('type', 'text').addClass('field clearable').attr('name', 'fromDuration').attr('placeholder', 'From')
								.timepicker
								(
									{
										minTime:		new Date(0),
										maxTime:		new Date(300000),
										timeFormat:		'mm:ss',
										interval:		0.1,
										dynamic:		false,
										change:			function(selectedTime)
										{
											let minTime	= element.find('input[name=fromDuration]').timepicker('option', 'minTime');

											if(!selectedTime) selectedTime = new Date(0);
											if(selectedTime.getUTCMinutes()*60+selectedTime.getUTCSeconds() !== minTime.getUTCMinutes()*60+minTime.getUTCSeconds())
												element.find('input[name=toDuration]').timepicker('option', 'minTime', new Date((selectedTime.getUTCMinutes() * 60 + selectedTime.getUTCSeconds()) * 1000));
											widget._go();
										}
									}
								),
								$('<input>').attr('type', 'text').addClass('field clearable').attr('name', 'toDuration').attr('placeholder', 'To')
								.timepicker
								(
									{
										minTime:		new Date(0),
										maxTime:		new Date(300000),
										timeFormat:		'mm:ss',
										interval:		0.1,
										dynamic:		false,
										change: function(selectedTime)
										{
											let maxTime	= element.find('input[name=fromDuration]').timepicker('option', 'maxTime');

											if(!selectedTime) selectedTime = new Date(300000);
											if(selectedTime.getUTCMinutes()*60+selectedTime.getUTCSeconds() !== maxTime.getUTCMinutes()*60+maxTime.getUTCSeconds())
												element.find('input[name=fromDuration]').timepicker('option', 'maxTime', new Date((selectedTime.getUTCMinutes() * 60 + selectedTime.getUTCSeconds()) * 1000));
											widget._go();
										}
									}
								)
							)
						)
						.append
						(	$('<td>').text('Recorded:'),
							$('<td>')
							.append
							(	$('<input type="text" class="field clearable" name="fromDate" placeholder="From" label="Recorded From">').uniqueId()
								.datepicker
								(
									{
										changeMonth:	true,
										changeYear:		true,
										numberOfMonths: 1,
										dateFormat:		'M dd, yy',
										onClose: function(selectedDate)
										{
											element.find('input[name=toDate]').datepicker('option', 'minDate', selectedDate);
										}
									}
								)
								.on
								(	'input',
									function()
									{
										try
										{
											$.datepicker.parseDate('M dd, yy', $(this).val());
											Errors.clear($(this));
										}
										catch(e)
										{
											Errors.set($(this), 'Recorded (From): Date is in incorrect format', 'warning');
										}
									}
								),
								$('<input>').attr('type', 'text').addClass('field clearable').attr('name', 'toDate').attr('placeholder', 'To')
								.datepicker
								(
									{
										changeMonth:	true,
										changeYear:		true,
										numberOfMonths: 1,
										dateFormat:		'M dd, yy',
										onClose: function(selectedDate)
										{
											element.find('input[name=fromDate]').datepicker('option', 'maxDate', selectedDate);
										}
									}
								)
								.on
								(	'input',
									function()
									{
										try
										{
											$.datepicker.parseDate('M dd, yy', $(this).val());
											Errors.clear($(this));
										}
										catch(e)
										{
											Errors.set($(this), 'Recorded (To): Date is in incorrect format', 'warning');
										}
									}
								)
							)
						)
					)
				)
				.on('change input', () => widget._go())
				;
			},
			//#endregion _criteriaForm
			//#region override(searchPane) _searchPage
			_searchPage:			function(page)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let promptText = element.find('[name=promptText]').val();
				if (promptText === String.empty)
					promptText = null;	// API expects null to avoid searching on this field

				return AudioPrompts.Service.match
				(
					element.find('[name=searchType]').val(),
					element.find('[name=promptText]').val(),
					element.find('[name=voiceTalent]').val(),
					element.find('[name=language]').val(),
					element.find('[name=gender]').val(),
					element.find('[name=tags]').val(),
					element.find('[name=notes]').val(),
					element.find('[name=fromDate]').val(),
					element.find('[name=toDate]').val(),
					element.find('[name=fromDuration]').val(),
					element.find('[name=toDuration]').val(),
					element.find('[name=deprecated]').val(),
					_itemsPerPage,
					page * _itemsPerPage
				)
			},
			//#endregion _searchPage
			//#region override(searchPane) _renderMatches
			_renderMatches:					function(matches: Search.AudioSearchResult)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	$('<table class="header">')
				.append
				(	$('<colgroup>')
					.append($('<col>'), $('<col>'), $('<col>'), $('<col>'), $('<col>'), $('<col>'), $('<col>')),
					$('<thead>')
					.append
					(	$('<tr class="ui-widget-header">')
						.append
						(	$('<th>').addClass('rank').text('Rank'),
							$('<th>').addClass('button').text('Play'),
							$('<th>').addClass('button').text('Edit'),
							$('<th>').addClass('label').attr('colspan', '4').text('Prompt')
						)
					)
				)
				.add
				(	$('<div class="scroll">')
					.append
					(	$('<table class="detail">')
						.append
						(	$('<colgroup>')
							.append($('<col>'), $('<col>'), $('<col>'), $('<col>'), $('<col>'), $('<col>'), $('<col>')),
							_.map
							(	_.toPairs(matches.AudioPrompts),
								function(match: [number, AudioPrompts.AudioPrompt])
								{
									let [rank, audio]	= match;

							return	$('<tbody>')
									.append
									(	$('<tr>')
										.append
										(	$('<td class="rank" rowspan="4">')
											.toggleClass('perfect', +rank > .999)
											.text(Math.floor(+rank * 100)),
											$('<td class="button" rowspan="4">')
											.append
											(	$('<button>')
												.button( { text: false, icons: { primary: 'ui-icon-volume-on' } } )
												.on
												(	'click',
													function()
													{
														AudioPrompts.playS3(audio.Name);
													}
												)
											),
											$('<td class="button" rowspan="4">')
											.append
											(	$('<button>')
												.button( { text: false, icons: { primary: 'ui-icon-pencil' } } )
												.on
												(	'click',
													function()
													{
														if (widget._preparingEdit)	// prevents double-click from opening two copies while the API call is busy
															return;
														widget._preparingEdit = true;	

														AudioPrompts.Service.get(audio.Name)
														.done
														(	function(audioPrompt)
															{
																Dialogs.pane
																(
																	{
																		pane:	$('<article>').audioPane(),
																		value:	audioPrompt,
																		width:	1048,
																		height:	605,
																	}
																)
																.done(() => widget._search() )
																.always(() => widget._preparingEdit = false);
															}
														);
													}
												)
											),
											$('<td class="label">')
											.text('Prompt Text:'),
											$('<td class="value prompt-text" colspan="3">')
											.text(audio.PromptText)
										),
										$('<tr>')
										.append
										(	$('<td class="label">')
											.text('Voice Talent:'),
											$('<td class="value">')
											.text(audio.VoiceTalent + ' (' + audio.Gender + ') - ' + audio.Language),
											$('<td class="label">')
											.text('Tags:'),
											$('<td class="value">')
											.text(audio.Tags)
										),
										$('<tr class="complex">')
										.append
										(	$('<td class="label">')
											.text('Notes:'),
											$('<td class="value">')
											.text(audio.Notes),
											$('<td class="label">')
											.text('Deprecated:'),
											$('<td class="value">')
											.css('color', audio.Deprecated ? 'red' : 'black')
											.text(audio.Deprecated ? 'Yes' : 'No')
										),
										$('<tr class="complex">')
										.append
										(	$('<td class="label">')
											.text('Duration:'),
											$('<td class="value">')
											.text(audio.Duration),
											$('<td class="label">')
											.text('Recorded:'),
											$('<td class="value">')
											.text(audio.DateRecorded)
										)
									);
								}
							),
							$('<tbody class="footer">').append( $('<tr>').append('<td colspan="7">') )
						)
					)
				);
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:	function()
			{
				return 'Search Audio Prompts';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	audioSearchPane(options?: Widget.AudioSearchPane.Options, element?: JQuery): Widget.AudioSearchPane.Widget;
}

interface JQuery
{
	audioSearchPane(...args: any[]):		any;
}

