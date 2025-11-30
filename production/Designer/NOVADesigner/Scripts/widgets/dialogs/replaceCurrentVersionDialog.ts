namespace Dialogs
{
	/*
	 *	#description		Display a dialog before replacing the current version
	 *						with the version in the PageState. It will inform the user
	 *						so they can determine if its safe to continue.
	 *						It will require a textual reason for replacing the current version.
	 *	@param {PageState}	pageState:	the page state object
	 *	@returns {promise}	done(reason):	Returns the textual reason
	 *						fail:			User canceled the dialog
	 */
	export function replaceCurrentVersion(pageState: PageStateProxy): JQueryPromise<string>
	{
		let appVersion = pageState.appVersion;
		if(_.isNil(appVersion))
			throw new Error('Must use with an AppVersion.');

		return $.Deferred<string>(function(defer)
		{
			let okID	= $.uniqueId();

			let body	= $('<div class="replaceCurrentVersionDialog">')
			.append
			(	$('<div class="validation ui-state-error">')
				.append
				(	$('<div>')
					.append( $('<span class="ui-icon eliza-icon-error">') )
				)
				.append
				(	$('<div>')
					.append
					(	$('<p>').text(`You have requested to restore over the current version of ${pageState.application.Name} with the version from ${appVersion.Created.format('shortDateTime')}.`),
						$('<p>').text('This action will create a copy of the current version which you can find in the Versions list, in case you need to recover it.'),
						$('<p>').text('You must supply a reason for restoring over the current version.')
					)
				)
			)
			.append
			(	UI.Form.create
				(
					{
						columnWidth:	400,
						labelWidth:		100,
						rows:
						[
							//#region Reason
							{
								label:			'Reason',
								columns:
								[
									UI.Field.textarea
									(	String.empty,
										{
											name:			'reason',
											title:			'Reason to replace',
											required:		true,
											disableEnterKey: true
										}
									)
									.on('keyup', function() { $(`#${okID}`).button('option', 'disabled', $(this).val() === ''); })
								]
							},
							//#endregion
						]
					}
				)
			)
			;

			Dialogs.action
			(
				{
					title:		`Restore over the current version of ${pageState.application.Name}`,
					message:	body,
					width:		500,
					buttons:
					[
						{
							id:			okID,
							action:		'ok',
							text:		'Approve restoring over the current version',
							icons:		{ primary: 'ui-icon-check' },
							disabled:	true
						}
					],
				}
			)
			.done
			(	function(action, dialog)
				{
					defer.resolve(dialog.find('[name=reason]').val());
				}
			)
			.fail(defer.reject);
		}).promise();
	}
}

