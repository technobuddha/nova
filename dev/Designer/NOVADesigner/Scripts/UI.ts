namespace UI
{
	//#region private variables
	let _theme:						string			= null;
	let _styleSheet:				CSSStyleSheet	= null;
	let _ruleTags									= null;
	let _ruleDisplayText							= null;
	let _ruleBorders								= null;
	let _showTags:					boolean			= Stash.local.getItem('showTags')			=== 'true';		//Default false
	let _showDisplayText:			boolean			= Stash.local.getItem('showDisplayText')	=== 'true';		//Default false
	let _showBorders:				boolean			= Stash.local.getItem('showBorders')		!== 'false';	//Default true
	let _splitPages:				string			= Stash.local.getItem('splitPages')			||  'vertical';	//Default 'vertical';
	let _autoPardonMe:				boolean			= Stash.local.getItem('autoPardonMe')		=== 'true';		//Default false
	let _animationSpeed:			number			= +Stash.local.getItem('animationSpeed')	||  750;		//Default 750
	let _inputDelay:				number			= +Stash.local.getItem('inputDelay')		||  3000;		//Default 3000
	let _authorScripts:				boolean			= Stash.local.getItem('authorScripts')		=== 'true';		// Default false
	let _lockCommmand:				boolean			= Stash.local.getItem('lockCommmand')		=== 'true';		// Default false
	let _continueIfMissingPrompts:	boolean			= Stash.local.getItem('continueIfMissingPrompts') === 'true';
	let _continueIfMissingGrammars:	boolean			= Stash.local.getItem('continueIfMissingGrammars') === 'true';
	let _whenActivated: JQueryCallback = null;	// $.Callbacks when inactive. null when active

	//#endregion


	//#region _executeSettings
	function _executeSettings()
	{
		if(_showTags)
			(_styleSheet.cssRules[_ruleTags] as CSSPageRule).style.removeProperty('display');
		else
			(_styleSheet.cssRules[_ruleTags] as CSSPageRule).style.setProperty('display', 'none');
		if(_showDisplayText)
			(_styleSheet.cssRules[_ruleDisplayText] as CSSPageRule).style.removeProperty('display');
		else
			(_styleSheet.cssRules[_ruleDisplayText] as CSSPageRule).style.setProperty('display', 'none');
		if(_showBorders)
			(_styleSheet.cssRules[_ruleBorders] as CSSPageRule).style.removeProperty('border');
		else
			(_styleSheet.cssRules[_ruleBorders] as CSSPageRule).style.setProperty('border', '2px solid #FFFFFF');
		$('.pageManager').pageManager('option', 'split', _splitPages);
		$('.previewSheet').previewSheet('option', { autoPardonMe: _autoPardonMe, animationSpeed: _animationSpeed, inputDelay: _inputDelay });

		Permissions.authorScripts	= _authorScripts;
		Permissions.lock			= _lockCommmand;
	}
	//#endregion
	//#region _checkForChanges
	// Returns an array of page and pane names if there are any changes that need saving/discarding
	// throughout the program.
	// Returns null if there are no changes to report.
	function _checkForChanges(): Array<string>
	{
		let names	= new Array<string>();

		// order of panes before pages is intentional, to allow modules to appear first
		$('.pane').each
		(	function()
			{
				if($(this).pane('option', 'dirty'))
					names.push($(this).pane('friendlyName', 'full'));
			}
		);
		$('.page').each
		(	function()
			{
				if($(this).page('option', 'dirty'))
					names.push($(this).page('friendlyName', 'full'));
			}
		);
		return names.length ? names : null;
	}
	//#endregion
	//#region _abandonAllChanges
	// If trying to abandon the app despite changes, such as during logout,
	// this clears the dirty flags so that window.onbeforeunload doesn't
	// prompt to stop the process.
	function _abandonAllChanges(): void
	{
		$('.page').each
		(	function()
			{
				$(this).page('option', 'dirty', false);
			}
		);
		$('.pane').each
		(	function()
			{
				$(this).pane('option', 'dirty', false);
			}
		);
	}
	//#endregion
	//#region Mutation Observer
	(	function()
		{
			function _insertNotify(node: JQuery): void
			{
				node.each
				(	function()
					{
						$(this).triggerHandler('nodeInserted');
						$(this).children().each( function() { _insertNotify($(this));  } );
					}
				);
			}

	return	new MutationObserver
			(	function(mutations)
				{
					mutations.forEach
					(	function(mutation)
						{
							if(mutation.type === 'childList')
							{
								_insertNotify($(mutation.addedNodes));
								//_removeNotify($(mutation.removedNodes));
							}
						}
					);
				}
			);
		}
	)()
	.observe(document.body, { childList: true, subtree: true } );
	//#endregion Mutation Observer
	//#region Error Handler
	window.onerror	=
	(	function(): (message: string, source: string, lineno: number, colno: number, error: Error) => void
		{
			let dialogMessage	= null;

	return	function(message: string, file: string, line: number, column: number, exception: Error): void
			{
				file								= file.substr(file.lastIndexOf('/')+1).split('?')[0];
				let errorMessage:	string			= null;
				let clip:			string			= String.empty;
				let tbody:			JQuery;

				let table = $('<table>')
				.append
				(	$('<thead>')
					.append
					(	$('<tr class="ui-widget-header">')
						.append( $('<th>').text('File') )
						.append( $('<th>').text('Line') )
						.append( $('<th>').text('Col') )
						.append( $('<th>').text('Function') )
					)
				)
				.append( tbody = $('<tbody>') );

				if(exception && exception.stack)
				{
					_.each
					(	exception.stack.split('\n'),
						function(stack)
						{
							let match	= /\s*at\s*(.*)\(https?:([^)]+)\)/.exec(stack);
							if(match)
							{
								let f	= match[2].slice(match[2].lastIndexOf('/')+1).split(':');
								let f0	= f[0].split('?')[0].trim();
								let f1	= f[1].trim();
								let f2	= f[2].trim();
								let f3	= match[1].trim();

								if(!f0.includes('jquery'))
								{
									tbody.append
									(	$('<tr>')
										.append( $('<td>').text(f0) )
										.append( $('<td>').text(f1) )
										.append( $('<td>').text(f2) )
										.append( $('<td>').text(f3) )
									);

									clip	+= '\r\n' + f0 + ':' + f1 + ':' + f2 + '\t' + f3;
								}
							}
							else
							if(errorMessage === null)
								errorMessage = stack.trim();
						}
					);
				}

				if(errorMessage === null)
					errorMessage	= message;

				if(tbody.children().length === 0)
				{
					tbody.append
					(	$('<tr>')
						.append( $('<td>').text(file) )
						.append( $('<td>').text(line) )
						.append( $('<td>').text(column) )
						.append( $('<td>').text(String.nbsp) )
					);
					clip	+= '\r\n' + file + ':' + line + ':' + column;
				}

				let	display	= $('<div class="error">')
				.append
				(	$('<div class="message">')
					.append( $('<div>').text(errorMessage) )
					.append
					(	$('<div>')
						.append
						(	$('<button tabindex="-1">')
							.button( { text: false, icons: { primary: 'ui-icon-copy' } } )
							.on
							(	'click',
								function()
								{
									let ta	= $(this).parent().find('textarea');
									(ta.show().get(0) as HTMLInputElement).select();
									document.execCommand('copy');
									ta.hide();
									Bubble.show( { my: 'left bottom', at: 'left top', of: $(this), contents: 'Error information copied to system clipboard', duration: 4000 } );
								}
							)
						)
						.append( $('<textarea>').text(errorMessage + clip) )
					)
				)
				.append
				(	$('<details>')
					.append( $('<summary>').text('Diagnostic Information') )
					.append( table )
				);

				if(typeof Dialogs !== 'undefined' && Dialogs.message)
				{
					if(dialogMessage)
						dialogMessage.after(display);
					else
					{
						dialogMessage = display;

						Dialogs.message
						(	'A unexpected JavaScript error has occured',
							dialogMessage,
							{ width: 600, className: 'unexpected-error' }
						)
						.always(function() { dialogMessage = null; });
					}
				}
				else
				{
					alert(`An unexpected JavaScript error has occured\n\n${message}\n${file}:${line}:${column}`);		// eslint-disable-line no-alert
				}
			};
		}
	)();
	//#endregion Error Handler
	//#region window.beforeunload
	$(window)
	.on
	(	'beforeunload',
		function()
		{
			let names = _checkForChanges();
			if(names)
				return `The following elements have unsaved changes that will be lost if you leave or reload this page: ${names.join('; ')}`;
			else
				return undefined;
		}
	);
	//#endregion

	//#region initialize
	export function initialize()
	{
		Access.initialize();
		MasterLogin.initialize();
		let initCallback = 	function()
		{

			Initialization.Service.available()
			.done
			(	function(result)
				{
					if(result.AvailableResult === false)
					{

						Delay(function () { initialize(); }, 3000);
					}
					else
					{
						MasterLogin.autoLogin(showMainWindow);
					}
				}
			);
		};
		Access.initializeSession(initCallback);

		_theme	= QueryString.get('theme');
	}
	//#endregion
	//#region showMainWindow
	export function showMainWindow()
	{

		function load(finishedCallback: (callback: () => void) => void)
		{
			// functions here must accept a single parameter, a callback function
			// NOTE: Consider changing this to execute in parallel
			let loadHandlers =
			[
				InternalClipboard.initialize,
				Applications.initialize,
				Genders.initialize,
				Languages.initialize,
				VoiceTalents.initialize,
				Grammars.initialize,
				AudioPrompts.initialize,
				ReleaseStates.initialize,
				AutoSave.initialize,
				Images.initialize,
				Customers.initialize,
				finishedCallback
			];

			let i = 0;

			function innerLoad()
			{
				if (i < loadHandlers.length)
				{
					loadHandlers[i++](innerLoad);
				}
			}
			innerLoad();
		}

		function run()
		{
			let style	= $('<style>');

			$('head').append(style);
			_styleSheet			= ((style.get(0) as HTMLStyleElement).sheet as CSSStyleSheet);
			_ruleTags			= _styleSheet.insertRule('.tags { display: none }',														_styleSheet.cssRules.length);
			_ruleDisplayText	= _styleSheet.insertRule('.moduleComponent[type=question] [name=displayText] { display: none }',		_styleSheet.cssRules.length);
			_ruleBorders		= _styleSheet.insertRule('.modulePane .moduleComponent.editing, .modulePane .moduleComponent.hover {}',	_styleSheet.cssRules.length);
			_executeSettings();
			$(document.body).trigger('resize');
			Delay(function() { $('.splash').remove(); });

			$(window)
			.on
			(	'focus',
				function()
				{
					if($('.dialoglogin').length)
					{
						if (_whenActivated)
							_whenActivated.fire(true);
						_whenActivated = null;
					}
					else
					{
						Access.keepAlive
						(	true,
							function()
							{
								if (_whenActivated)
									_whenActivated.fire(true);
								_whenActivated = null;
							},
							function()
							{
								if (_whenActivated)
									_whenActivated.fire(false);
								_whenActivated = null;
							}
						);
					}
				}
			)
			.on
			(	'blur',
				function()
				{
					_whenActivated = $.Callbacks();
				}
			)
			.on
			(	'click keypress',
				function()
				{
					// This is designed to capture many of the click and keypress events in effort
					// to have a lot, but not total coverage of user actions.
					// If there is code using event.stopPropagation, determine if it needs its own call to keepAlive.
					if(!$('.dialoglogin').length)
						Access.keepAlive(false);
				}
			);
		    $('.explorerSheet').explorerSheet('SetInitialPath');

		}

		MainWindow.setup();

		load(function()	{ run(); });
	}
	//#endregion
	//#region tryToAbandonChanges
	/*
		*	@description		If there are changes, this tries to get the user to discard them through a dialog.
		*	@param {string}		callerName	The name of the operation being attempted (added to the cancel button of the dialog).
		*	@returns {promose}	done: No changes, or the user has discarded them
		*						fail: User cancelled
		*/
	export function tryToAbandonChanges(callerName): JQueryPromise<void>
	{
		return $.Deferred<void>(function(defer)
		{
			let names = _checkForChanges();
			if(names)
			{
				Dialogs.action
				(
					{
						title:	'Unsaved Changes',
						message:
							$('<p>').text('There are unsaved changes in the following elements:')
							.append
							(	$('<ul>')
								.append( _.map(names, function(name) { return $('<li>').text(name); }) )
							)
							.append
							(	$('<p>')
								.append( $('<span>').text('If you click Discard Changes, ') )
								.append( $('<span>').css( { 'color': 'red', 'font-weight': 'bold' } ).text('all of these changes will be lost.') )
							),
						buttons:
						[
							{ action: 'noChanges', text: 'Discard Changes', icons: { primary: 'ui-icon-trash' } },
						],
						cancel:	{ text:	'Do not ' + callerName }
					}
				)
				.done
				(	function(action)
					{
						switch(action)
						{
							case 'noChanges':
							{
								_abandonAllChanges();
								AutoSave.save();	// ensures AutoSave does not prompt to recover as the page reopens.
								defer.resolve();
								break;
							}
						}
					}
				)
				.fail(defer.reject);
			}
			else
				defer.resolve();
		}).promise();
	}
	//#endregion
	//#region Force_abandonAllChanges
	export function force_abandonAllChanges()
	{
		_abandonAllChanges();
	}
	//#endregion
	//#region settings
	export function settings()
	{
		function GeneralOptions(): JQuery
		{
			return $('<td>').addClass('group')
				.append( $('<div>').addClass('line')
					.append($('<div>').addClass('settingLabel').text('Split Windows Horizontally First'))
					.append($('<div>').addClass('settingValue center')
						.append( $('<input type="checkbox" name="splitPages">').prop('checked', _splitPages === 'horizontal') ))
				);
		}

		function ModuleEditorOptions() : JQuery
		{
			return $('<td>').addClass('group')
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Show Tags') )
					.append( $('<div>').addClass('settingValue center').append( $('<input type="checkbox" name="showTags">').prop('checked', _showTags) ) )
				)
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Show Question Display Text') )
					.append( $('<div>').addClass('settingValue center').append( $('<input type="checkbox" name="showDisplayText">').prop('checked', _showDisplayText) ) )
				)
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Show Component Borders') )
					.append( $('<div>').addClass('settingValue center').append( $('<input type="checkbox" name="showBorders">').prop('checked', _showBorders ) ) )
				)
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Can add custom Scripts'))
					.append( $('<div>').addClass('settingValue center').append($('<input type="checkbox" name="authorScripts">').prop('checked', _authorScripts)))
				)
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Can lock model components'))
					.append( $('<div>').addClass('settingValue center').append($('<input type="checkbox" name="lockCommmand">').prop('checked', _lockCommmand)))
				);
		}

		function PreviewOptions() : JQuery
		{
			return $('<td>').addClass('group')
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Automatically run Pardon Me') )
					.append( $('<div>').addClass('settingValue center').append( $('<input type="checkbox" name="autoPardonMe">').prop('checked', _autoPardonMe) ) )
				)
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Animation Speed') )
					.append( $('<div>').addClass('settingValue center').append( $('<div name="animationSpeed">').slider( { range: 'min', value: -_animationSpeed, min: -1400, max: -100 } ) ) )
				)	
				.append( $('<div>').addClass('line')
					.append( $('<div>').addClass('settingLabel').text('Input Delay') )
					.append( $('<div>').addClass('settingValue center').append( $('<div name="inputDelay">').slider( { range: 'min', value: _inputDelay, min: 1000, max: 5000 } ) ) )
				);
		}

		function FileGenerationOptions(): JQuery
		{
			return $('<td>').addClass('group')
				.append( $('<div>').addClass('line')
					.append($('<div>').addClass('settingLabel').text('Continue if prompts are missing'))
					.append($('<div>').addClass('settingValue center').append($('<input type="checkbox" name="continueIfMissingPrompts">').prop('checked', _continueIfMissingPrompts)))
				)
				.append( $('<div>').addClass('line')
					.append($('<div>').addClass('settingLabel').text('Continue if grammars are missing'))
					.append($('<div>').addClass('settingValue center').append($('<input type="checkbox" name="continueIfMissingGrammars">').prop('checked', _continueIfMissingGrammars)))
				);
		}
		Dialogs.form
		(
			{
				width:		600, //818,
				className:	'settings',
				custom:
				$('<table>')
				.append
				(	$('<tbody>')
					.append
					(	$('<tr>')
						.append( $('<th class="ui-widget-header">').text('General')  )
						.append( $('<th class="ui-widget-header">').text('Module Editor')  )
					)
					.append
					(	$('<tr>')
						.append( GeneralOptions() )
						.append( ModuleEditorOptions() )
					)
					.append
					(	$('<tr>')
						.append($('<th class="ui-widget-header">').text('Preview') )
						.append($('<th class="ui-widget-header">').text('File Generation')  )
					)
					.append
					(	$('<tr>')
						.append( PreviewOptions() )
						.append( FileGenerationOptions() )
					)

				),
				title:	'Settings',
				onOK:	function(form)
				{
					_showTags			= form.find('[name=showTags]').is(':checked');
					_showDisplayText	= form.find('[name=showDisplayText]').is(':checked');
					_showBorders		= form.find('[name=showBorders]').is(':checked');
					_splitPages			= form.find('[name=splitPages]').is(':checked') ? 'horizontal' : 'vertical';
					_autoPardonMe		= form.find('[name=autoPardonMe]').is(':checked');
					_animationSpeed		= form.find('[name=animationSpeed]').slider('value') * -1;
					_inputDelay			= form.find('[name=inputDelay]').slider('value');
					_authorScripts		= form.find('[name=authorScripts]').is(':checked');
					_lockCommmand		= form.find('[name=lockCommmand]').is(':checked');
					_continueIfMissingPrompts = form.find('[name=continueIfMissingPrompts]').is(':checked');
					_continueIfMissingGrammars = form.find('[name=continueIfMissingGrammars]').is(':checked');
					_executeSettings();
					Stash.local.setItem('showTags',			_showTags.toString());
					Stash.local.setItem('showDisplayText',	_showDisplayText.toString());
					Stash.local.setItem('showBorders',		_showBorders.toString());
					Stash.local.setItem('splitPages',		_splitPages.toString());
					Stash.local.setItem('autoPardonMe',		_autoPardonMe.toString());
					Stash.local.setItem('animationSpeed',	_animationSpeed.toString());
					Stash.local.setItem('inputDelay',		_inputDelay.toString());
					Stash.local.setItem('authorScripts',	_authorScripts.toString());
					Stash.local.setItem('lockCommmand',		_lockCommmand.toString());
					Stash.local.setItem('continueIfMissingPrompts', _continueIfMissingPrompts.toString());
					Stash.local.setItem('continueIfMissingGrammars', _continueIfMissingGrammars.toString());
				}
			}
		);
	}
	//#endregion settings
	//#region normalizeText
	export function normalizeText(text: string): string
	{
		return	_.isNil(text)
				? String.empty
				: text.replace(RegExp.nbsp, ' ').replace(/\s\s/g, ' '+String.nbsp).replace(/^\s/, String.nbsp).replace(/\s$/, String.nbsp);
	}
	//#endregion
	//#region denormalizeText
	export function denormalizeText(text: string): string
	{
		return	_.isNil(text)
				? String.empty
				: text.replace(RegExp.nbsp, ' ');
	}
	//#endregion
	//#region windowActive
	// Returns true when the browser window is active and false when not.
	export function windowActive()
	{
		return !_.isNil(_whenActivated);
	}
	//#endregion
	//#region whenActivated
	// Use with functions that must wait until the window is active.
	// Once active, they must still wait for the Access.KeepAlive function
	// to complete before taking an action.
	// There are two conditions:
	// 1. The window is already active. The caller should proceed normally.
	// 2. The window is inactive. The caller should wait until it is active.
	//    Even when active, the user may have been logged out preventing
	//    continuation.
	// The callback runs the user's code. It takes one parameter, a boolean.
	// When true, run the normal code.
	// When false, there was an error and a login screen is now up.
	// Typical case is a button click that will do an AJAX call.
	// The AJAX call must happen after Access.keepAlive approves that it can go.
	export function whenActive(callback: (active: boolean) => void)
	{
		if (_whenActivated)
			_whenActivated.add(callback);
		else
			callback(true);
	}
	//#endregion


	//#region theme
	export declare let theme: string;
	Object.defineProperty(UI, 'theme', { get: function() { return _theme; } });
	//#endregion
}
