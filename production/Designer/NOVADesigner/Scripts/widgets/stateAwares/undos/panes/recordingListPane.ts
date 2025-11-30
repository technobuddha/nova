namespace Widget.RecordingListPane
{
	export interface Options		extends Widget.Pane.Options
	{
		report?:								Applications.Service.RecordingList;
	}

	export interface Widget			extends Widget.Pane.Widget
	{
		options:								Options;

		_displayReport():						void;
	}

	$.widget
	(	'eliza.recordingListPane',
		$.eliza.pane,
		{
			//#region options
			options:
			<Options>
			{
				title:				'Recording List',
			},
			_setOption:			function(key, value)
			{
				let widget	= this;

				widget._super(key, value);

				if(key === 'report')
					widget._displayReport();
			},
			//#endregion
			//#region _create
			_create:			function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('recordingListPane');

				widget._displayReport();
				console.log(widget.options.report.Severity);
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function(): Array<Tools.Item>
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

		return	[
					new Tools.Button
					(
						{
							className:	'save',
							icon:		'eliza-icon-upload',
							label:		'Publish',
							onClick:	() => { widget.save();	},
							enabled:	() => { return options.report.Severity === 'OK' && element.find('[errorID]').length === 0; }
						}
					),
				] as Tools.Item[];
			},
			//#endregion
			//#region override(pane) _save
			/**
			 *	@description		Publish the recording lists
			 */
			_save:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.pageState.application;

				return $.Deferred(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							let jobs	= [];

							element.find('.report').each
							(	function()
                                {
                                    let voice = $(this).text().substring(0, $(this).text().indexOf('\n'));
                                    voice = voice.substring(voice.lastIndexOf(' ') + 1);
                                    jobs.push(Applications.Service.publishRecordingList(application.ApplicationId, voice, $(this).text()));
								}
							);

							$.whenAll(jobs)
							.done
							(	function()
								{
									widget._setOption('dirty', false);
									widget.close();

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
			//#region _displayReport
			_displayReport:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element.empty();
				let options		= widget.options;
				let application	= widget.pageState.application;
				let report		= options.report;

				//#region Error
				if(report.Severity === 'Error')
				{
					element
					.append
					(	$('<div class="error-message">')
						.append( $('<p class="resolution ui-state-error-text">').text('You must correct the following error(s) before generating the recording list:') )
					);
					if(report.Errors.length)
					{
						let ul	= $('<ul>');

						$.each
						(	report.Errors,
							function(i, error)
							{
								ul.append( $('<li class="ui-state-error-text">').text(error) );
							}
						);
						element
						.append
						(	$('<div class="errors">')
							.append(ul)
						);
					}
					let tbody;
					let	table	= $('<table>')
					.append
					(	$('<thead>')
						.append
						(	$('<tr>')
							.append( $('<th class="ui-widget-header">').text('Module') )
							.append( $('<th class="ui-widget-header">').text('Errors') )
						)
					)
					.append( tbody = $('<tbody>') );
					let summaries = [];

					$.each(report.Summary, function(i, summary) { summaries.push(summary); });
					$.each
					(	summaries.sort( function(a, b) { return a.Name.toLowerCase().localeCompare(b.Name.toLowerCase()); }),
						function(i, summary)
						{
							if(summary.Errors.length)
							{
								let errors	= $('<td class="ui-state-default">');

								$.each
								(	summary.Errors,
									function(j, error)
									{
										errors.append( $('<p class="ui-state-error">').text(error) );
									}
								);
								tbody.append
								(	$('<tr>')
									.append( $('<td class="ui-state-default">').text(summary.Name) )
									.append( errors )
								);
							}
						}
					);
					if(tbody.children().length)
						element.append( $('<div class="error-summary">').append(table) );
				}
				//#endregion
				//#region Warning
				else
				if(report.Severity === 'Warning')
				{
					element
					.append
					(	$('<div class="error-message">')
						.append( $('<p class="resolution ui-state-error-text">').text('You must correct the following error(s) before generating the recording list:') )
					)
					.append
					(	$('<div class="resolution">')
						.append
						(	$('<button>')
							.button( { label: 'Mark and Auto-bind all prompts' } )
							.on
							(	'click',
								function(event, ui)				// eslint-disable-line no-unused-vars
								{
									let needsCheckIn = false;
									let runAutoBind = function()
									{
										Applications.Service.generateRecordingList(application.ApplicationId, true)
										.done
										(	function(result)
											{
												if(result.Refresh)
												{
													widget.pageState.page.applicationPage('refresh');
												}
												widget._setOption('report', result);
											}
										)
										.always
										(	function()
											{
												if(needsCheckIn)	// new check out
													Versioning.checkIn(widget.pageState.proxy(), application.ReleaseStateId, 'Generate RecordingList marked and bound prompts.');
											}
										);
									};
									Versioning.getCheckOutState(application.ApplicationId)
									.done(function(state)
									{
										if (state === 0)
										{
											Versioning.checkOut(widget.pageState.proxy(), false)
												.done(function()
												{
													needsCheckIn = true;
													runAutoBind();
												});
										}
										else if (state === 2)
										{
											runAutoBind();
										}
										else
											Dialogs.message('Check out failed', 'Could not check out this application. No changes have occurred.');
									});


								}
							)
						)
						.append
						(	$('<button>')
							.button( { label: 'Proceed With Unmarked Prompts' } )
							.on
							(	'click',
								function(event, ui)				// eslint-disable-line no-unused-vars
								{
									report.Severity	= Object.keys(report.Reports).length === 0 ? 'Empty' : 'OK';
									widget._displayReport();
								}
							)
						)
					);
					let tbody;
					let	table	= $('<table>')
					.append
					(	$('<thead>')
						.append
						(	$('<tr>')
							.append( $('<th class="ui-widget-header" rowspan="2">').text('Module') )
							.append( $('<th class="ui-widget-header" colspan="2">').text('Prompts') )
							.append( $('<th class="ui-widget-header" rowspan="2">').text('Warnings') )
						)
						.append
						(	$('<tr>')
							.append( $('<th class="ui-widget-header">').text('Marked') )
							.append( $('<th class="ui-widget-header">').text('Unmarked') )
						)
					)
					.append( tbody = $('<tbody>') );
					let summaries = [];

					$.each(report.Summary, function(i, summary) { summaries.push(summary); });
					$.each
					(	summaries.sort( function(a, b) { return a.Name.toLowerCase().localeCompare(b.Name.toLowerCase()); }),
						function(i, summary)
						{
							if(summary.Errors.length)
							{
								let errors	= $('<td class="ui-state-default">');

								$.each
								(	summary.Errors,
									function(j, error)
									{
										errors.append( $('<p class="ui-state-error">').text(error) );
									}
								);
								tbody.append
								(	$('<tr>')
									.append( $('<td class="ui-state-default">').text(summary.Name) )
									.append( $('<td class="ui-state-default">').text(summary.Marked) )
									.append( $('<td class="ui-state-default">').addClass(summary.Unmarked > 0 ? 'ui-state-error' : null).text(summary.Unmarked) )
									.append( errors )
								);
							}
						}
					);
					element
					.append
					(	$('<div class="summary">')
						.append(table)
					);
				}
				//#endregion
				//#region Empty
				else
				if(report.Severity === 'Empty')
				{
					element
					.append( $('<p>').text('There are no prompts that need to be recorded.') );
				}
				//#endregion
				//#region OK
				else
				{
					let buttons = $('<div>').uniqueId();

					$.each
					(	report.Reports,
						function(voiceTalent)
						{
							let selector	= $('<input type="radio">')
							.uniqueId()
							.attr('name',	buttons.prop('id'))
							.attr('value',	voiceTalent)
							.on
							(	'click',
								function(event)
                                {
									event.stopPropagation();
									element.find('.report.active').removeClass('active').addClass('inactive');
									element.find('.report[name="' + voiceTalent + '"]').addClass('active').removeClass('inactive');
								}
							);

							buttons
							.append(selector)
							.append( $('<label>').attr('for', selector.prop('id')).text(voiceTalent) );
						}
                    );

                    let voiceTalentOverrideDiv = $('<div>').uniqueId();
                    let vts = [];
                    VoiceTalents.Service.get().done(
                        function (voiceTalents: VoiceTalents.VoiceTalent[])
                        {
                            for (var i = 0; i < voiceTalents.length; i++)
                                vts.push(voiceTalents[i].Name);
                                voiceTalentOverrideDiv.append(UI.Field.label('Override Voice Talent:', null)
                                .append(UI.Field.select
                                    (vts[0],
                                    {
                                        name: 'voiceTalent',
                                        label: 'Override Voice Talent',
                                        title: 'Override Voice Talent',
                                        required: false,
                                        values: vts,
                                        change: function ()
                                        {
                                            let originalVoice = element.find('.report.active').attr('name');
                                            Applications.Service.generateRecordingList(application.ApplicationId, true, originalVoice + ':' + $(this).val())
                                            .done
                                            (
                                                function (result)
                                                {
                                                    widget.options.report.Reports[originalVoice] = result.Reports[originalVoice];
                                                    widget._setOption('report', widget.options.report);
                                                    let selector = '[type=radio][value=' + originalVoice +']';
                                                    Delay(function ()
                                                        {
                                                            $(selector).click(); 
                                                        }
                                                    );                                                   
                                                }
                                            )
                                        }
                                    }
                                    )));
                        }
                    );
                   

 

					let downloadButtonDiv = $('<div>').uniqueId();
					let downloadRecordingListLink = $('<a href="" id="downloadRecordingListLink" download="" >Download</a>').uniqueId();
					downloadRecordingListLink.on('click', function ()
					{
						let report = $('.report.active');
						this.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(report[0].outerText);

						var currentDate = new Date();
						var MM = (currentDate.getMonth() + 1) < 10 ? '0' + (currentDate.getMonth() + 1) : (currentDate.getMonth() + 1);
						var DD = currentDate.getDate() < 10 ? '0' + currentDate.getDate() : currentDate.getDate();
						var hh = currentDate.getHours() < 10 ? '0' + currentDate.getHours() : currentDate.getHours();
						var mm = currentDate.getMinutes() < 10 ? '0' + currentDate.getMinutes() : currentDate.getMinutes();
						var ss = currentDate.getSeconds() < 10 ? '0' + currentDate.getSeconds() : currentDate.getSeconds();

						this.download = application.Name + '_' + report.attr('name') + '_' + currentDate.getFullYear() + MM + DD + hh + mm + ss + '.txt';

					});

					downloadButtonDiv.append(downloadRecordingListLink);

					element
					.append($('<div class="section-header ui-state-default">').text('Reports'))
					.append
					(	$('<div class="strip eliza-widget-strip">')
						.append($('<div class="left">').append(buttons.buttonset()))
                        .append($('<div class="right">').append(voiceTalentOverrideDiv).append(downloadButtonDiv.buttonset()))
					);

					$.each
					(	report.Reports,
						function(voiceTalent, output)
						{
							element
							.append
							(	$('<pre class="report inactive">')
								.attr('name', voiceTalent)
								.text(output)
							);
						}
					);
					Delay
					(	function()
						{
							buttons.find('input').first().trigger('click');
						}
					);
				}
				//#endregion
				widget.toolbar();
			},
			//#endregion
			//#region override friendlyName
			friendlyName:	function()
			{
				return 'Recording List';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	recordingListPane(options?: Widget.RecordingListPane.Options, element?: JQuery): Widget.RecordingListPane.Widget;
}

interface JQuery
{
	recordingListPane(...args: any[]):		any;
}
