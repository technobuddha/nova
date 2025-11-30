/*
ALERT: This code is intended to be shared amongst different projects, not just NOVA.
It is already in use in the Eliza Portal.
Each app should have a copy of it, so they can tweak it, but in the end, the goal is
to avoid bringing anything app specific into this file.
As a result, Access.Service namespace is elsewhere because it is NOVA specific.
*/

namespace Access
{
	/*
	The Access object provides Authentication and Authorization functions.
	It keeps track of the current authenticated user and a session id.
	Both are used when working with the server side, where there is a similar
	Access class.
	It also tracks a user timeout, which is defined by the server
	and clocked here. When it reaches certain values, it will trigger
	a message to the UI to let it determine what to do, such as
	displaying a warning that timeout in imminent or time has expired (relogin needed).

	Authentication involves three functions: login(un, pw), keepAlive(), and logout().
	It has several supporting methods: autoLogin(), getDisplayName()

	Authorization is not yet developed, but is expected to be a function that
	takes the data type and action (add, edit, delete, etc) requested and return
	true if the user has access.
	Authorization is closely connected to Authentication as the logged in user
	dictates access rules, such as through roles.

	IMPORTANT SETUP
	You must attach handlers to communicate with the server by calling
	Access.getServerHandlers() and assigning each member the appropriate function.
	*/

	// Current Session Token used to identify different app sessions.
	// For example, if two windows are open for the same login, they have unique sessionids
	// to handle their own locks.
	let _sessionToken = null;	// Assigned by initialize() function with value from the server

	// Current logged in user name or null if no login.
	// Retrieved from loginResponse.
	let _userName = null;

	// Session timeout in seconds. Timers count down from this and fire callbacks
	// found in Options.
	// Overwritten by a value returned from the server during login
	// Retrieved from loginResponse.
	let _timeOut = 20 * 60;

	// Name to show in the UI. It could be the user name or a real name.
	// Retrieved from loginResponse.
	let _displayName = null;

	// An object tree that represents details about this user,
	// including roles. Its definition is pending. For now, it is an object.
	// Retrieved from loginResponse.
	let _userData = null;

	let _prevUserName = null;	// state between current and last to monitor for changed login
	let _lastKeepAliveCheck = 0;	// time in ticks of the last keepAlive check.
	let _nextTimeoutTimerId = null;	// a window.setTimeout result used for _nextTimeout timer.
	let _nextTimeoutWarningTimerId = null;	// a window.setTimeout result used for _nextTimeoutWarning timer.

	/**
	 * 	Set by Configure. Provides the caller with the ability to customize behaviors.
	 */
	export class Options
	{
		constructor()
		{
			this.timeoutWarningCallback = null;
			this.timeoutCallback = null;
			this.keepAliveCallback = null;
			this.keepAliveFailedCallback = null;
			this.timeoutWarningTolerance = 5 * 60;
			this.keepAliveUpdateTolerance = 60;
		}

		
		// Function called at the time of _nextTimeoutWarning.
		// Function has no parameters and no returned result
		public timeoutWarningCallback: Function;

		// Function called at the time of _nextTimeout.
		// Function has one parameters and no returned result
		// Function parameter is an optional string describing what invoked this.
		public timeoutCallback: Function;

		// Optional function that is called from keepAlive function.
		//	Function takes one parameter and returns no result.
		//	The parameter is a callback function that takes one parameter, the timeout.
		//	Your code must call the callback function passing in the timeout.
		//	When the timeout is > 0, more time is granted for that number of seconds.
		//	When 0, the user is logged out.
		public keepAliveCallback: Function;

		// Optional, but recommended, function that is called from the keepAlive function.
		// It occurs when the server notifies the keepAlive function that
		// the user has been logged out. Your implementation should
		// prompt the user to login again before allowing them access to the UI.
		// Function takes one parameter, the keepAliveResponse object, and returns no result.
		// keepAliveResponse contains ErrorCode and ErrorMessage properties.
		public keepAliveFailedCallback: Function;

		// Timeout warning given with this many seconds left in the session
		public timeoutWarningTolerance: number;

		// Minimum number of seconds that the keepAlive function
		// should ignore unforced calls to limit the traffic
		// made by frequent calls.
		public keepAliveUpdateTolerance: number;
	}

	// Set by Configure. Provides the caller with the ability to customize behaviors.
	let _options = new Options();

	// Functions to interact with the server.
	// To use Access, you must establish all handlers here.
	// Designed to allow various ways to authenticate, including to mock in unit tests.
	// To initialize, call Access.getServerHandlers() and assign its members.
	export class ServerHandlers
	{
		constructor()
		{
			this.initializeSessionHandler = null;
			this.loginHandler = null;
			this.logoutHandler = null;
			this.autoLoginHandler = null;
			this.keepAliveHandler = null;
		}
		// Calls the server to initialize a session and abandon any previous session
		// Function definition function(callback)
		// It returns no result.
		// Callback takes one parameter, the new session token that should be passed
		// send as HTTP HEADER X-ClientSessionToken in later AJAX calls.
		public initializeSessionHandler: Function;

		// Calls the server to login.
		// Function definition: function(username, password, callback)
		// It returns no result.
		// Callback takes one parameter, the loginResponse object and returns no result.
		// LoginResponse identifies success or failure in its properties.
		// If successful, it should have setup: ErrorCode=0, UserName, DisplayName, UserData, and TimeOut.
		// If failed, it should have setup: ErrorCode, ErrorMessage.
		public loginHandler: Function;

		// Calls the server to logout.
		// Function definition: function(callback)
		// It returns no result.
		// The callback takes no parameters and returns no result.
		public logoutHandler: Function;

		// Attempts to auto login, where it checks if the client side has
		// an auth token, and validates it with the server.
		// Function definition: function(callback)
		// It returns no result.
		// Callback takes one parameter, the loginResponse object and returns no result.
		// LoginResponse identifies success or failure in its properties.
		// If successful, it should have setup: ErrorCode=0, UserName, DisplayName, UserData, and TimeOut.
		// If failed, it should have setup: ErrorCode, ErrorMessage.
		public autoLoginHandler: Function;

		// Handles the keepAlive function, potentially calling the server
		// to tell it that the user is still active.
		// Function definition: function(callback)
		// It returns no result.
		// Callback takes one parameter, a keepAliveResponse object, and returns no result.
		keepAliveHandler: Function;
	};
	let _serverHandlers = new ServerHandlers();

	interface BaseAccessResponse
	{
		ErrorCode:					number;
		ErrorMessage:				string;
	}


	/* --- loginResponse object definition ----------------
		The loginResponse object are results sent back by the server's Login function,
		describing success or failure.
		It has these properties:
		 * ErrorCode - Integer. Identifies success with 0 or a code for an error.
		 * ErrorMessage - String. When there is an error code other than 0, this
				is describes the issue for that error code.
		 * UserName - String. The user name of the login.
		 * DisplayName - String. Name to show in the UI. It could be the user name or a real name.
		 * UserData - Object from JSON. An object tree that represents details about this user,
			including roles. Its definition is pending. For now, it is an object.
		 * Timeout - Integer. Number of seconds to timeout when there is no activity.
	*/

		export interface LoginResponse extends BaseAccessResponse
		{
			UserName:					string;
			DisplayName:				string;
			UserData:					any;
			Timeout:					number;
		}


	/* --- keepAliveResponse object definition ----------------
		The loginResponse object are results sent back by the server's Login function,
		describing success or failure.
		It has these properties:
		 * ErrorCode - Integer. When 0, indicates there is a new timeout issued.
			Otherwise there is an error. However, not all errors means they are logged out.
		 * ErrorMessage - String. When there is an error code other than 0, this
				is describes the issue for that error code.
		 * NewTimeout - Integer. New number of seconds to timeout when there is no activity.
				When 0, they are logged out.
	*/
		export interface KeepSessionAliveResponse extends BaseAccessResponse
		{
			NewTimeout:					number;
		}


	// Used to handle a successful login.
	// Passed the loginResponse generated by requestLogin
	// successCallback - Function that takes one parameter, boolean indicating if the logged in user,
	//	changed, and returns nothing. Use the flag to determine if the UI needs a restart.
	function successfulLogin(loginResponse: LoginResponse, successCallback)
	{
		_userName = loginResponse.UserName;
		_displayName = loginResponse.DisplayName ? loginResponse.DisplayName : loginResponse.UserName;
		_userData = loginResponse.UserData;
		if (loginResponse.Timeout != null)
		{
			_timeOut = loginResponse.Timeout;
		}
		setupTimeouts(_timeOut);
		if (successCallback)
			successCallback(!_prevUserName || _prevUserName !== _userName);
	}

	// Used to handle a failed login.
	// Passed the loginResponse generated by requestLogin
	// failureCallback - Function that takes three parameters and returns nothing.
	// Parameters are: userName (string), errorCode (integer) and errorMessage (string).
	function failedLogin(loginResponse: LoginResponse, failureCallback)
	{
		_userName = _prevUserName;	// this is "undo" so additional attempts to enter the last username won't be considered a different user
		if (failureCallback)
			failureCallback(loginResponse.UserName, loginResponse.ErrorCode, loginResponse.ErrorMessage);
	}

	function logoutCleanup()
	{
		abandonTimeouts();
		_prevUserName = _userName;
		_userName = null;
		_displayName = null;
		_userData = null;
	}


	// Resets timers associated with timeouts.
	function setupTimeouts(timeOutInSeconds)
	{
		abandonTimeouts();

		_nextTimeoutTimerId = window.setTimeout(_options.timeoutCallback, timeOutInSeconds * 1000);
		if (timeOutInSeconds >= _options.timeoutWarningTolerance + 10)
			_nextTimeoutWarningTimerId = window.setTimeout(
				_options.timeoutWarningCallback,
				(timeOutInSeconds - _options.timeoutWarningTolerance) * 1000);

		_lastKeepAliveCheck = new Date().valueOf();
	}

	function abandonTimeouts()
	{
		if (_nextTimeoutTimerId)
			window.clearTimeout(_nextTimeoutTimerId);
		_nextTimeoutTimerId = null;

		if (_nextTimeoutWarningTimerId)
			window.clearTimeout(_nextTimeoutWarningTimerId);
		_nextTimeoutWarningTimerId = null;
	}


	// Async. Establish the sessionToken.
	// Call prior to any other API calls and if needed before relogin.
	// Callback is a function that is called after completion.
	// It takes no parameters and returns no result.
	export function initializeSession(callback)
	{
		let handlerCallback = function(sessionToken)
		{
			refreshSessionToken(sessionToken);
			if (callback)
				callback();
		}
		if (_serverHandlers.initializeSessionHandler)
			_serverHandlers.initializeSessionHandler(handlerCallback);
		else
			throw new Error('Must set initializeSessionHandler in the serverHandlers.');

	}

	// Async. Attempts to login.
	// successCallback - Called when login is successful.
	//			Function that takes one parameter, boolean indicating if the logged in user,
	//			changed, and returns nothing.
	//			 Use the flag to determine if the UI needs a restart.
	// failureCallback - Called when login failed.
	//			Function that takes three parameters and returns nothing.
	//			Parameters are: userName (string), errorCode (integer) and errorMessage (string).
	// Returns nothing. Notifies results through the callbacks.
	export function login(userName, password, successCallback, failureCallback)
	{
		if (!_sessionToken)
			throw new Error('Must call initialize with a sessionid');

		let callback = function(loginResponse: LoginResponse)
		{
			if (loginResponse.ErrorCode <= 0)	// when negative, it is a warning message
			{
				successfulLogin(loginResponse, successCallback);
				return true;
			}

			failedLogin(loginResponse, failureCallback);
			return false;
		}
		// Intentionally do not logout before logging in because we want to use this
		// if the auth has timed out. In that case, we want to preserve locks
		// and other resources associated with the client session ID.
		// publicAPI.logout();
		logoutCleanup();
		if (_serverHandlers.loginHandler)
			_serverHandlers.loginHandler(userName, password, callback);
		else
			throw new Error('Must set loginHandler in the serverHandlers.');
	}

	// Async. Forces a logout. Safe to call if already logged out.
	// userCallback - optional function called after. Takes no parameters.
	// Returns nothing.
	export function logout(userCallback?)
	{
		let callback = function()
		{
			logoutCleanup();
			if (userCallback)
				userCallback();
		};
		if (_serverHandlers.logoutHandler)
			_serverHandlers.logoutHandler(callback);
		else
			throw new Error('Must set logoutHandler in the serverHandlers.');
	}

	// Async. Determines if there is a need to login.
	// Login state may be persisted in a cookie
	// which can be used to check for a live login.
	// Returns nothing.
	// * abandonSession - When false, you are just checking for a login
	//   and don't expect to reset the sessionid. When true,
	//	 a new sessionToken is expected.
	// * loggedInCallback - Function called if there is an active login.
	//	 The function takes one parameter, the user name, so the UI can know that detail.
	//	 It returns nothing.
	// * notLoggedInCallback - Function called if there is no active login.
	//	 The function takes no parameters and returns nothing.
	export function autoLogin(loggedInCallback, notLoggedInCallback)
	{
		if (!_sessionToken)
			throw new Error('Must call initialize with a sessionid');

		let callback = function(loginResponse: LoginResponse)
		{
			if (loginResponse.ErrorCode === 0)
			{
				// had a user name that differs from the one on the server
				if (_userName && (_userName != loginResponse.UserName))
				{
					logout();
					notLoggedInCallback();
				}
				else
				{
					successfulLogin(loginResponse, null);
					loggedInCallback(loginResponse.UserName);
				}
			}
			else
			{
				logout();
				notLoggedInCallback();
			}
		}
		if (_serverHandlers.autoLoginHandler)
			_serverHandlers.autoLoginHandler(callback);
		else
			throw new Error('Must set autoLoginHandler in the serverHandlers.');
	}

	// Returns the user interface friendly name for the user
	// or null if not logged in.
	export function getDisplayName(): string
	{
		return _displayName;
	}

	// Async. Notifies that there has been activity.
	// It messages the server to keep the session active.
	// It resets the timeout timer allowing the user more time in the session
	// unless the server notifies it that the user has timed out or logged out.
	// Returns nothing.
	// If you need notification, setup options.keepAliveCallback.
	// If the server indicates timeout or logout occurred, it will automatically invoke logout().
	// * force - when true, force the keepAlive check to happen. WHen false,
	// It will happen only if 1 minute has gone by since the last full check.
	export function keepAlive(force?, successCallback?, failureCallback?)
	{
		if (!_sessionToken || !_userName)
			return;

		let now = new Date().valueOf();
		if (!force && (now - _lastKeepAliveCheck) < 1000 * _options.keepAliveUpdateTolerance)
		{
			if (successCallback)
				successCallback();
			return;
		}

		_lastKeepAliveCheck = now;


		let callback = function(keepAliveResponse: KeepSessionAliveResponse)
		{
			let newTimeout = keepAliveResponse.NewTimeout;
			let defresolve = true;
			let allowcb = true;
			if (newTimeout > 0)
			{
				setupTimeouts(newTimeout);
			}
			else if (newTimeout === 0)
			{
				if ((keepAliveResponse.ErrorCode == 3)
					//||(keepAliveResponse.ErrorCode == 200))
					)
				{
					if (_options.keepAliveFailedCallback)
						_options.keepAliveFailedCallback(keepAliveResponse);
					else
						window.location.href = window.location.href;
					allowcb = false;

				}
				else if (_options.timeoutCallback)
					_options.timeoutCallback(keepAliveResponse.ErrorMessage);
				else
					logout();
				defresolve = false;
			}
			else
			{
				defresolve = false;
				allowcb = false;	// there was another error that doesn't get handled by keepAliveCallback
			}
			if (allowcb && _options.keepAliveCallback)
				_options.keepAliveCallback(newTimeout > 0);
			if (defresolve)
			{
				if (successCallback)
					successCallback();
			}
			else
			{
				if (failureCallback)
					failureCallback();
			}
		};

		abandonTimeouts();
		if (_serverHandlers.keepAliveHandler)
			_serverHandlers.keepAliveHandler(callback);
		else
			throw new Error('Must set keepAliveHandler in the serverHandlers.');

	}

	export function getOptions()
	{
		return _options;
	}
/*
	// Replaces the _options, where you can configure this system.
	export function configure(options)
	{
		_options = $.extend({}, options);
		if (!_options.timeoutWarningTolerance)
			_options.timeoutWarningTolerance = 5 * 60;
		if (!_options.keepAliveUpdateTolerance)
			_options.keepAliveUpdateTolerance = 60;

	}
*/
	// Required call when initializating, to establish the serverHandlers.
	export function getServerHandlers()
	{
		return _serverHandlers;
	}

	// Gets the session ID that is shared with the server for all Access.svc requests.
	export function getSessionToken()
	{
		return _sessionToken;
	}

	// When an API call returns a session token, it must replace the current one.
	export function refreshSessionToken(sessionToken)
	{
		_sessionToken = sessionToken;
	}

	/* This is a preliminary look at a permission check function. For now, it is a conversation starter.
	// Determines if the logged in user can use a specific activity
	// on a feature, such as "Module" + "Edit"
	// * feature - string. A name known to the authorization system
	//		that reflects something that you want to access.
	//		It is often a data type, but can be a functional type like "Reports".
	// * action - string. A name known to the authorization system
	//		and is specific to the feature. It reflects an action
	//		to apply to the feature, such as "Add", "Edit", "View", "Run".
	hasPermission: function(feature, action)
	{
		return true;	//!!PENDING
	}
	*/



}
