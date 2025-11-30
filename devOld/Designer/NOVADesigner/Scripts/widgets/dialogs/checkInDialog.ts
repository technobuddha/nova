namespace Dialogs
{
	const	_defaultOptions =
	{
		closing:				false,
		hasWarnings:			false,
		hasErrors:				false,
		autoCheckedOut:		false,
	};

	const	_stateMessage =
	{
		0:	'There have been no changes.',
		1:	'You have changes that have not been saved.',
		2:	'No changes have occurred since you last saved.',
		3:	'You have changes that have not been saved.'
	};

	function _getCheckInOptionsForm(pageState?)
	{
		let form: UI.Form.UIForm =
		{
			columnWidth:		400,
			errorIndicator:		'row',
			labelWidth: 100,
			rows:
			[
				//#region Description
				{
					label:			'Description',
					columns:
					[
						UI.Field.textarea
						(	String.empty,
							{
								name:			'versionDescription',
								title:			'Version Description',
								required:		false,
							}
						)
					]
				},
				//#endregion
			]
		};
		return UI.Form.create(form);
	}

	/*
	 *	#description		Display a dialog requesting the user to answer Save, Discard or Cancel,.
	 *						This will serve both Save changes and Unresolved errors cases as you
	 *						can change all text and hide unneeded buttons.
	 *	@param {PageState}	pageState:	the page state object
	 *	@param {object}		options:	key-value pairs for dialog options
	 *							{boolean}	closing	:		When true, the app is being closed and relevant options are needed.
	 *							{boolean}	hasWarnings		When true, tell the user there are validation warnings.
	 *							{boolean}	hasErrors		When true, tell the user that there are validation errors and they cannot save.
	 *							{boolean}	autoCheckedOut	When true, the check out was automatically established.
	 *														When closing, the user may want to save and keep it checked out.
	 *							{array}		unsavedChanges	An array of strings, which are names of pages and panes that have unsaved changes.
	 */
	export function checkIn(pageState, options)
	{
		return $.Deferred(function(defer)
		{
			let openDialog = true;
			pageState = PageState.resolve(pageState);
			options = $.extend({}, _defaultOptions, options);
			// let the async request for the next version number
			// update even if the dialog is already on screen.
			let vnElement = $('<span>').uniqueId();
			Versioning.peekNextVersionNumber(pageState.applicationId)
				.done(function (versionNumber) {
					if (openDialog)
						vnElement.text(versionNumber.toString());
				});
			let body		= $('<div class="checkInDialog">');

			if(options.unsavedChanges && options.unsavedChanges.length)
			{
				body.append
				(
					$('<div class="validation ui-state-default">')
					.append
					(	$('<div>')
						.append( $('<span class="ui-icon eliza-icon-save">') )
					)
					.append
					(	$('<div>')
						.append( $('<span>').text('The following elements contain unsaved changes:') )
						.append
						(	$('<ul>')
							.append( _.map(options.unsavedChanges, function(name: string) { return $('<li>').text(name); } ) )
						)
					)
				);
			}
			else
				body.append( $('<p>').text(_stateMessage[pageState.sinceCheckout]));

			if(options.hasErrors)
			{
				body.append
				(	$('<div class="validation ui-state-error">')
					.append
					(	$('<div>')
						.append( $('<span class="ui-icon eliza-icon-error">') )
					)
					.append
					(	$('<div>')
						.append( $('<p>').text('There are unresolved errors. Cannot save changes until these errors are fixed.') )
						.append( $('<p>').text('Resume editing to address them.') )
					)
				);
			}
			else
			if(options.hasWarnings)
			{
				body.append
				(	$('<div class="validation ui-state-highlight">')
					.append
					(	$('<div>')
						.append( $('<span class="ui-icon eliza-icon-warning">') )
					)
					.append
					(	$('<div>')
						.append( $('<p>').text('There are validation warnings. Resume editing to address them.') )
					)
				);
			}

			if(!options.hasErrors)
			{
				let id	= $.uniqueId();

				body.append
				(	$('<p>')
					.append( $('<span class="ui-icon">').addClass(pageState.isDirty ? 'ui-icon-disk' : 'ui-icon-check') )
					.append( $('<input type="radio" name="checkInOption" value="saveAndCheckIn" />').prop('id', id) )
					.append( $('<label>').attr('for', id).text(pageState.isDirty ? 'Save and check in.' : 'Check in.') )
				);
			}

			if(options.closing && pageState.isDirty && !options.hasErrors)
			{
				let id	= $.uniqueId();

				body.append
				(	$('<p>')
					.append( $('<span class="ui-icon ui-icon-disk" />') )
					.append( $('<input type="radio" name="checkInOption" value="saveAndKeepCheckedOut" />').prop('id', id) )
					.append( $('<label>').attr('for', id).text('Save and keep checked out.') )
				);
			}

			if(pageState.isDirty)
			{
				let id	= $.uniqueId();

				body.append
				(	$('<p>')
					.append( $('<span class="ui-icon ui-icon-trash" />') )
					.append( $('<input type="radio" name="checkInOption" value="discardAndCheckIn" />').prop('id', id) )
					.append( $('<label>').attr('for', id).text(pageState.sinceCheckout >= 2 ? 'Discard changes since last saved and check in.' : 'Discard changes and check in.') )
				);
			}

			if(options.closing)
			{
				let id	= $.uniqueId();

				body
				.append
				(	$('<p>')
					.append( $('<span class="ui-icon">').addClass(pageState.isDirty ? 'ui-icon-trash' : 'ui-icon-suitcase') )
					.append( $('<input type="radio" name="checkInOption" value="discardAndKeepCheckedOut" />').prop('id', id) )
					.append( $('<label>').attr('for', id).text(pageState.isDirty ? 'Discard changes and keep checked out.' : 'Keep checked out.') )
				);
			}

			let id	= $.uniqueId();
			body
			.append
			(	$('<p>')
				.append( $('<span class="ui-icon ui-icon-pencil" />') )
				.append( $('<input type="radio" name="checkInOption" value="cancel" />').prop('id', id) )
				.append( $('<label>').attr('for', id).text(_defaultOptions.hasErrors ? 'Resume editing and fix errors.' : 'Resume editing.') )
			);
			let checkInOpts = $('<fieldset>')
				.append($('<legend>').text('Check in options'))
				.append(_getCheckInOptionsForm(pageState))
				.append('Version number assigned to a check in: ')
				.append(vnElement);

			body.append(checkInOpts);

			let okID	= $.uniqueId();
			body.find('input[type=radio]').each
			(	function()
				{
					$(this).on('click', function() { $('#' + okID).button('option', 'disabled', false); } );
				}
			);

			Dialogs.action
			(
				{
					title:		'Check in ' + pageState.application.Name,
					message:	body,
					width:		500,
					buttons:
					[
						{
							action:		'ok',
							id:			okID,
							text:		'OK',
							icons:		{ primary: 'ui-icon-check' },
							disabled:	true
						}
					],
				}
			)
			.done
			(	function(action, dialog)
				{
					let description		= dialog.find('[name=versionDescription]').val();
					let releaseStateId	= pageState.application.ReleaseStateId || 0;
					let checkedValue	= dialog.find('[name=checkInOption]:checked').val();

					if(checkedValue === 'cancel')
						defer.reject(checkedValue, releaseStateId, description);
					else
						defer.resolve(checkedValue, releaseStateId, description);
				}
			)
			.fail(defer.reject)
			.always(function () {
				openDialog = false;
			});
		}).promise();
	}
}
