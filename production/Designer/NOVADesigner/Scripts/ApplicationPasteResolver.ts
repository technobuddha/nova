function ApplicationPasteResolver(programID: number): JQueryPromise<Applications.PasteResults>
{
	return $.Deferred<Applications.PasteResults>(function(defer)
	{
		if(InternalClipboard.type === 'applications')
		{
			let	clipboard:		InternalClipboard.Clipboard			= InternalClipboard.paste();
			let ca:				Applications.CompleteApplication	= new Applications.CompleteApplication(clipboard.items[0]);
			let application:	Applications.Application			= ca.Application;
			let form:			UI.Form.UIForm						= { columnWidth: 400, rows: [] };
			let unbind:			boolean								= false;

			//#region Notify about unbinding prompts
			if(InternalClipboard.hostname !== location.hostname)
			{
				unbind	= true;
				form.rows.push( { message: 'The application on the clipboard comes from another system. All prompts will be unbound.', icon: 'warning' } );
			}
			//#endregion
			//#region Notify about unrecognized languages
			let	delLanguages	= _.filter(application.Languages, (l) => !Languages.has(l));

			if(delLanguages.length > 0)
			{
				form.rows.push
				(	{
						message:	`The following unrecognized ${'language'.quantity(delLanguages.length)} will be removed from this application:`,
						icon: 'warning'
					},
					{
						custom:		[
							$('<td>'),
							$('<td>')
							.append
							(	$('<table class="delLanguages">')
								.append
								(	$('<thead>')
									.append
									(	$('<tr class="ui-widget-header">')
										.append($('<td>').text('Code'))
									),
									$('<tbody>')
									.append( _.map(delLanguages, (l) => $('<tr>').append( $('<td>').text(l).attr('title', l) )) )
								)
							)
						]
					}
				);
			}
			//#endregion
			//#region Notify about unrecognized voice talents
			if(application instanceof Applications.SpeechApplication)
			{
				let delVoiceTalents	= _.filter(application.VoiceTalents, (v) => !VoiceTalents.has(v));

				if(delVoiceTalents.length > 0)
				{
					form.rows.push
					(
						{
							message:	`The following unrecognized voice ${'talent'.quantity(delVoiceTalents.length)} will be removed from this application:`,
							icon:		'warning'
						},
						{
							custom:		[
								$('<td>'),
								$('<td>')
								.append
								(	$('<table class="delVoiceTalents">')
									.append
									(	$('<thead>')
										.append
										(	$('<tr class="ui-widget-header">')
											.append($('<td>').text('Name'))
										),
										$('<tbody>')
										.append( _.map(delVoiceTalents, (v) => $('<tr>').append( $('<td>').text(v).attr('title', v) )) )
									)
								)
							]

						}
					);
				}
			}
			//#endregion
			//#region Check to see if the application name already exists
			Applications.Service.uniqueName(application.Name, programID)
			.done
			(	function(name)
				{
					//#region Notify about changed name
					if(application.Name !== name)
					{
						form.rows.push( { message: `The application "${application.Name}" exists, pasted application will be renamed to "${name}".`, icon: 'information' } );
						application.Name	= name;
					}
					//#endregion
					//#region Notify when there are no issues
					if(form.rows.length === 0)
					{
						form.rows.push( { message: 'The application can be imported without issues.', icon: 'information' } );
					}
					//#endregion
					//#region display the form
					Dialogs.form
					(
						{
							dialogClass:	'applicationPasteResolver',
							form:			form,
							title:			'Paste Application',
						}
					)
					//#endregion
					.done
					(	function()
						{
							Applications.Service.paste(programID, ca, unbind)
							.done(defer.resolve)
							.fail(defer.fail)
							;
						}
					)
					.fail(defer.fail)
					;
				}
			)
			.fail(defer.reject)
			;
		}
		else
		{
			Dialogs.message
			(	'Paste Application',
				'The clipboard does not contain aa application'
			)
			.always( function() { defer.reject(); } );
		}
	}).promise();
};
