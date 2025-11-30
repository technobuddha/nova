namespace Dialogs
{
	const	_defaultOptions		=
	{
		unresolvedErrors:	false,
		save:				{ text: 'Save',				icons: { primary: 'ui-icon-disk' } },
		discardChanges:		{ text: 'Discard Changes',	icons: { primary: 'ui-icon-trash' } },
		cancel:				{ text: 'Cancel',			icons: { primary: 'ui-icon-cancel' } },
		name:				'Unknown',
		message:			'There are unsaved changes in {0}.',
		title:				'Unsaved Changes',
	};

	const	_unresolvedOptions	=
	{
		save:				null,
		cancel:				{ text: 'I will fix them now' },
		message:			'There are unresolved errors in {0}. Cannot save changes until these errors are fixed.',
		title:				'Unresolved Errors',
	};

	/*
	 *	Dialogs.saveOrDiscardChanged(options)
	 *
	 *	#description		Display a dialog requesting the user to answer Save, Discard or Cancel.
	 *	@param {object}		options:	key-value pairs for dialog options
	 *
	 *						{boolean}	unresolvedErrors	If true, there are unresolved errors preventing the saveAs.
	 *														Many of the defaults values for the options below depend on this setting
	 *														default: false
	 *
	 *						{object}	saveAs				$.button options for saveAs
	 *														When null, no saveAs button is displayed
	 *														default:	(unresolvedErrors === false)	{ text: 'Save', icons: { primary: 'ui-icon-disk' } }
	 *																	(unresolvedErrors === true)		null
	 *
	 *						{boolean}	discard				$.buttons options for discard changes
	 *														When null, no discard changes button is displayed
	 *														default:	{ text: 'Discard Changes', icons: { primary: 'ui-icon-trash' } }
	 *
	 *						{boolean}	cancel				$.buttons options for cancel
	 *														default:	(unresolvedErrors === false)	{ text: 'Cancel', icons: { primary: 'ui-icon-cancel' } }
	 *																	(unresolvedErrors === true)		{ text: 'I will fix them now', icons: { primary: 'ui-icon-cancel' } }
	 *
	 *						{string}	name				Name of the object being saved
	 *														default:	'Unknown'
	 *
	 *						{string}	message				Message to display to the user, {0} is replaces by the value of the name option
	 *														default:	(unresolvedErrors === false)	'There are unsaved changes in {0}.'
	 *																	(unresolvedErrors === true)		'There are unresolved errors in {0}. Cannot saveAs changes until these errors are fixed.',
	 *
	 *						{string}	title				Title to display at the top of the dialog
	 *														default:	(unresolvedErrors === false)	'Unsaved Changes'
	 *																	(unresolvedErrors === true)		'Unresolved Errors'
	 *
	 *	@returns {promise}	done(action):	Returns the name button the user choose: 'saveAs' or 'discard'
	 *						fail:			User cancelled the dialog
	 */
	export function saveOrDiscardChanges(options)
	{
		if(options.unresolvedErrors)
			options = $.extend(true, {}, _defaultOptions, _unresolvedOptions, options);
		else
			options	= $.extend(true, {}, _defaultOptions, options);

		let dialogOptions =
		{
			title:		options.title,
			message:	options.message.replace('{0}', options.name),
			buttons:	[],
			cancel:		null,
		};

		if(options.save)
			dialogOptions.buttons.push( $.extend({ action: 'save' }, options.save ) );

		if(options.discardChanges)
			dialogOptions.buttons.push( $.extend({ action: 'discard'}, options.discardChanges) );

		dialogOptions.cancel = options.cancel;

		return Dialogs.action(dialogOptions);
	}
}
