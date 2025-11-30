interface JQueryElizaNamespace
{
	login: JQueryUI.Widget;
}

interface JQuery
{
	login(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.login',
		{
			//#region options
			options:
			{
				title:				'Log in',
				errorHeaderText:	null,	// shows the errorHeader with this text
				successCallback:	null,	// function that is called when login worked. No parameters
				//timeout:			10		// number of minutes for a timeout due to not submitting a login
				//							// timeout value should be part of the session's timeout calculation
				//							// which is forms authentication timeout + this + 2 minutes
			},
			_setOption:		function(key, value)
			{
				let widget	= this;
				let element	= widget.element;

				if(key === 'title')
				{
					element.find('#title').text(value);
				}
				else
				if(key === 'errorHeaderText')
				{
					element.find('#errorHeader').text(value).show();
				}

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element.append
				(	$('<div class="login frame">')
					.append( $('<h2 class="title">').text('Log In') )
					.append
					(	$('<form id="loginform">')
						.append( $('<div id="errorHeader" class="errorHeader" >').text('There were errors.') )
						.append
						(	$('<div class="formField">')
							.append( $('<label for="LoginUserName">').text('User Name:') )
							.append( $('<input name="LoginUserName" type="text" id="LoginUserName" class="textEntry" value="" required="required" autocomplete="off" />') )
						)
						.append
						(	$('<div class="formField">')
							.append( $('<label for="LoginPassword">').text('Password:') )
							.append( $('<input name="LoginPassword" type="password" id="LoginPassword" class="passwordEntry" value="" required="required" />') )
						)
						.append
						(	$('<p class="formControl">')
							.append( $('<span id="errorMessage" class="errorMessage" style="float:left;" />') )
							.append( $('<input type="button" value="Enter" id="LoginButton" name="LoginButton" style="float:right;" />') )
						)
					)
				);

				if (options.errorHeaderText)
					element.find('.errorHeader').text(options.errorHeaderText);
				else
					element.find('.errorHeader').hide();

				if (options.title)
					element.find('.login>.title').text(options.title);

				element.find('#LoginButton')
				.on(
					'click',
					function(event)
					{
						event.stopImmediatePropagation();
						widget._submit();
					}
				);

				element.find('#LoginUserName,#LoginPassword')
				.on
				(	'change',
					function()
					{
						$(this).closest('.formField').addClass('needsValidation');
					}
				)
				.on
				(	'keypress',
					function(event)
					{
						if(event.which === Keycode.enter && !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
							$('#LoginButton').triggerHandler('click');
					}
					);
				element.find('#LoginUserName').focus();

				//widget._startTimeout();
				let un = QueryString.get('un');
				let pw = QueryString.get('pw');
				if (un)
					element.find('#LoginUserName').val(un);
				if (pw)
					element.find('#LoginPassword').val(pw);
				if (!options.errorHeaderText && un && pw && QueryString.get('autologin'))
					Delay(function()
					{
						$('#LoginButton').triggerHandler('click');
					}, 100);
			},
			//#endregion
			//#region _submit
			_submit:					function()
			{
				let widget	= this;
				let options = widget.options;
				$('.errorHeader').hide().text('There were errors.');
				$('.errorMessage').text('').hide();
				$('.formField').addClass('needsValidation');
				if (($('#LoginUserName').get(0) as HTMLInputElement).validity.valid && ($('#LoginPassword').get(0) as HTMLInputElement).validity.valid)
				{
					if (widget._loggingIn)
						return;

					let userName = $('#LoginUserName').val();
					let password = $('#LoginPassword').val();

					$('#LoginButton').attr('disabled', 'disabled').val('Logging in');
					widget._loggingIn = true;

					let initCallback = function()
					{
						Access.login
						(	userName,
							password,
							options.successCallback,
							function(un, errorCode, errorMessage) // failed login
							{
								$('#LoginButton').removeAttr('disabled').val('Enter');
								widget._loggingIn = false;
								$('#errorHeader').show();
								$('#errorMessage').addClass('serverError').text(errorMessage).show();
								//widget._startTimeout();
							}
						);
					};

					Access.initializeSession(initCallback);
				}
				else
				{
					$('.errorHeader').show();
					$('.errorMessage').removeClass('serverError').text('A required field needs an entry.').show();
					$('.login.frame input:invalid').first().focus();
				}
			},
			//#endregion
			/*
			_timerId : null,
			_clearTimeout: function()
			{
				if (this._timerId != null)
					window.clearTimeout(this._timerId);
				this._timerId = null;

			},
			_startTimeout:	function()
			{
				if (this._timerId != null)
					window.clearTimeout(this._timerId);
				// restart after 10 minutes because the session may have expired
				this._timerId = window.setTimeout(
					function()
					{
						Dialogs.message('Log in timeout',
							'Your session has been closed due to no activity. Click OK and the application will restart in a new session.',
							{
								callback: function()
								{
									UI.force_abandonAllChanges();
									window.location = window.location.href;
								}
							});
					},
					1000 * 60 * this.options.timeout);
			},
			*/
		}
	);
}
