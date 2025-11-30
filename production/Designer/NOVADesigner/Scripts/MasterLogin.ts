namespace MasterLogin
{
	function _setupWindow(successCallback)
	{
		let htmlContent =
		'<div id="masterlogin" class="masterlogin">' +
			'<h2>NOVA Designer</h2>' +
			'<div class="inner">' +
			'</div>'  +
		'</div>';
		let options =
		{
			title: 'Log in',
			errorHeaderText: null,
			successCallback: function()
			{
				$('#masterlogin').remove();
				$(document.body).removeClass('loginBackdrop');
				$('.splash').show();

				successCallback();
			}
		};
		$(document.body).append(htmlContent);
		$('.inner').login(options);
		$(document.body).addClass('loginBackdrop');
		$('.splash').hide();
	}

	function _setupDialog(initialMessage, successCallback)
	{
		if ($('.dialoglogin').length)
		{
			// dialog is already open
			return;
		}
		let ld = null;
		let options =
		{
			title: 'Log in to NOVA Designer',
			errorHeaderText: initialMessage,
			successCallback: function(userChanged)
			{
				ld.dialog('close').dialog('destroy').remove();

				successCallback(userChanged);
			}
		};
		ld = $('<div class="dialoglogin">')
		.login(options)
		.dialog
		(
			{
				title:			'Log in',
				modal:			true,
				resizable:		false,
				width:			400,
				dialogClass:	'no-close',
				buttons:		[],
				beforeClose:	function(event)
				{
				// the cancel button's click event is not fired on esc...
					if (event.keyCode === $.ui.keyCode.ESCAPE)
					{
						return false;
					}
					return true;
				}

			}
		)
		.after('<fieldset class="dialoglogin notice"><legend>Notice</legend><p>If you do not want to log in, please close your browser window.</p>' +
		'<p>If you log in as a different user, <span style="text-decoration:underline;">any unsaved work will be lost</span>.</p></fieldset>');
	}

	// Shows the User Interface for login
	export function show(callback)
	{
		_setupWindow(callback);
	}

	// Checks if there is an active auth tick and
	// automatically completes the login.
	// If not, it calls show to make the user login.
	export function autoLogin(callback)
	{
		Access.autoLogin(callback, function() { show(callback); });
	}

	// Alternative UI that displays a modal dialog box over
	// the current UI to login.
	export function showDialog(initialMessage, callback)
	{
		_setupDialog(initialMessage, callback);
	}

	// Configures the serverHandler functions needed by Access
	// and establishes its options.
	export function initialize()
	{
		// this is covered in UI: Access.initialize()
		let warningDlg = false;
		let options = Access.getOptions();
		options.timeoutWarningCallback = function()
		{
			if(!warningDlg)
			{
				warningDlg = true;
				Dialogs.message
				(	'Timeout imminent',
					'Timeout imminent. Click OK to continue your session.',
					{
						callback: function()
						{
							warningDlg = false;
							Access.keepAlive(true);
						}
					}
				);
			}
		};

		// Function called at the time of _nextTimeout.
		// Function has no parameters and no returned result
		options.timeoutCallback = function(msg: string)
		{
			if (!msg)
				msg = 'Your log in session has timed out';

			if(warningDlg)
			{
				$('.modalmessage').dialog('close').dialog('destroy').remove();
				warningDlg = false;
			}

			MasterLogin.showDialog(msg, function(userChanged)
			{	// successful login
				if (userChanged)
				{
					Dialogs.message('User changed',
						'This session has been closed because you logged out elsewhere.<br /><br />The application will now restart. Unfortunately any unsaved work will be lost.',
						{
							callback: function()
							{
								UI.force_abandonAllChanges();
								// does not log out because the user already has authenticated
								window.location.href = window.location.href;
							}
						});
				}
			});
		};

		options.keepAliveFailedCallback = function(keepAliveResponse: Access.KeepSessionAliveResponse)
		{
			Dialogs.message('Session closed',
				'This session has been closed because of this condition:<br /><span style="font-style: italic;">'
				+ keepAliveResponse.ErrorMessage +
				'</span>.<br /><br />The application will now restart. Unfortunately any unsaved work will be lost.',
				{
					callback: function()
						{
							UI.force_abandonAllChanges();
							// does not log out because the user already has authenticated
							window.location.href = window.location.href;
						}
				});
		};

		// Optional function that is called from keepAlive function.
		//	Function takes one parameter and returns no result.
		//	The parameter is a callback function that takes one parameter, the timeout.
		//	Your code must call the callback function passing in the timeout.
		//	When the timeout is > 0, more time is granted for that number of seconds.
		//	When 0, the user is logged out.
		options.keepAliveCallback = null;



/*
		let serverHandlers = Access.getServerHandlers();

		serverHandlers.initializeSessionHandler = function(callback)
		{
			Access.Service.initializeSession()
			.done(callback);
		};

		// Important: The AJAX call must attach the "X-ClientSessionToken" http request header
		// with the value from Access.getSessionToken().
		serverHandlers.loginHandler = function(username, password, callback)
		{
			Access.Service.login(username, password)
			.done(callback);
		};

		serverHandlers.logoutHandler = function(callback)
		{
			Access.Service.logout()
			.done(callback);
		};

		serverHandlers.autoLoginHandler = function(callback)
		{
			Access.Service.autoLogin()
			.done(callback);
		};

		serverHandlers.keepAliveHandler = function(callback)
		{
			Access.Service.keepSessionAlive()
			.done(callback);
		};
*/
		if (window.location.hostname === 'localhost')
		{
			options.timeoutWarningTolerance = 5 * 60;


			// timeout warning tolerance in 'towarn=' option
			let x = /[\?\&]towarn\=(\d+)/;
			let m = x.exec(window.location.search.toLowerCase());
			if (m && m[0])
				options.timeoutWarningTolerance = parseInt(m[1]);

			x = /[\?\&]act\=(\d+)/;
			m = x.exec(window.location.search.toLowerCase());
			if (m && m[0])
				options.keepAliveUpdateTolerance = parseInt(m[1]);
		}
	}
}
