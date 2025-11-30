namespace Access
{
	/**
	 * Connects the serviceHandlers to the Access.Services.
	 */
	export function initialize()
	{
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

	}
	export namespace Service
	{

		export function initializeSession(): JQueryPromise<string>
		{
			return Ajax<string>('Access', 'InitializeSession', null, { beforeSend: null });
		}

		export function login(username: string, password: string): JQueryPromise<LoginResponse>
		{
			return Ajax<LoginResponse>('Access', 'Login', { 'UserName': username, 'Password': password });
		}

		export function autoLogin(): JQueryPromise<LoginResponse>
		{
			return Ajax<LoginResponse>('Access', 'AutoLogin');
		}

		export function logout(): JQueryPromise<void>
		{
			return Ajax<void>('Access', 'Logout');
		}

		export function keepSessionAlive(): JQueryPromise<KeepSessionAliveResponse>
		{
			return Ajax<KeepSessionAliveResponse>('Access', 'KeepSessionAlive');
		}
	}
}