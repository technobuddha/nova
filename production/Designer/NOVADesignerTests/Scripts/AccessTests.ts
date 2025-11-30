// IMPORTS:
/// <reference path="../ThirdParty References.ts" />
/// <reference path="../Mocks/MockAjax.ts" />

// THE ACTUAL UNIT TO TEST:
/// <reference path="../../NOVADesigner/Scripts/Access.ts" />

QUnit.test("Access:__Verify", function (assert) {
	console.log('test1');
	assert.ok(window['jQuery'] !== undefined, "Load jquery failed");
	assert.ok(window['Access'] !== undefined, "Load Access.ts failed");
});


QUnit.module("Access:Configure", 
{
    beforeEach: function () 
	{
		var self = this;

	// override these values in the test function
		self.ReturnErrorCode = 0;		
		self.ReturnErrorMessage = '';	
		self.ReturnTimeout = 20 * 60;	
		self.ReturnDisplayName = 'My Name';
		self.ReturnUserData = {};
		self.NeedsLogin = true;


		self.LoginRan = false;
		self.LogoutRan = false;
		self.ActivityRan = false;

		var serverHandlers = Access.getServerHandlers();


			// Does nothing with username and password.
			// Creates the loginResponse and passes it to the callback
		serverHandlers.loginHandler = function(username, password, callback)
		{
			self.LoginRan = true;
			var loginResponse = 
			{
				UserName : username,
				DisplayName : self.ReturnDisplayName,
				UserData : self.ReturnUserData,
				ErrorCode : self.ReturnErrorCode,
				ErrorMessage : self.ReturnErrorMessage,
				Timeout : self.ReturnTimeout,
			};

			callback(loginResponse);
		};

		// Replaces the logout that calls the server. Designed for testing.
		// Function takes no parameters. Returns no result.
		serverHandlers.logoutHandler = function()
		{
			self.LogoutRan = true;
		};

		serverHandlers.autoLoginHandler = function(callback)
		{
			if (!self.NeedsLogin) // has login
				callback(
					{ 
						UserName: 'username', 
						DisplayName: self.ReturnDisplayName,
						UserData : self.ReturnUserData,
						Timeout: this._timeout,
						ErrorCode : 0
					});	// indicates an active login
			else
				callback(
					{ 
						UserName: null, 
						DisplayName : null,
						UserData : null,
						Timeout: this._timeout,
						ErrorCode : 1000,
						ErrorMessage : 'Not logged in'
					});	// indicates an active login
		};

		// Replaces the activity function that calls the server. Designed for testing.
		// Function takes no parameters. Returns an integer number of seconds before
		// the next timeout. Returns 0 if the user was logged out.
		serverHandlers.keepAliveHandler = function()
		{
			self.ActivityRan = false;
			return {'ErrorCode': 0, 'NewTimeout': self.ReturnTimeout };
		};


    }
});

QUnit.test("Access:Login success", function (assert) 
{
	this.ReturnErrorCode = 0;
	this.ReturnErrorMessage = null;
	this.ReturnTimeout = 5 * 60;
	this.ReturnDisplayName = 'My Name';

	var ranSuccess = false;
	Access.refreshSessionToken('abc');

	var result = Access.login("Any", "PW",
		function()	// success callback
		{
			ranSuccess = true;
		},
		function()	// failed callback
		{
			assert.ok(false, "should not run failed callback");
		});
	assert.ok(ranSuccess);
});
