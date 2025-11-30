var Ajax =
(	function()
	{	'use strict';

		//#region _errorBox
		function _errorBox(xhr, service, operation)
		{
			let table;

			let errorMessage	= String.empty;
			let stackClip		= String.empty;

			let txt = xhr.responseText;
			if(typeof(txt) === 'string')
			{
				let	bodyStart	= txt.indexOf('<body>');
				let bodyEnd		= txt.indexOf('</body>');

				if(bodyStart >= 0 && bodyEnd >= 0)
					txt = txt.slice(bodyStart + 6, bodyEnd);

				try
				{
					let	body		= $(txt);
					let children	= body.children();

					if(body.prop('id') === 'content' && children.length === 3)
					{
						let tbody;
						table	= $('<table>')
						.append
						(	$('<thead>')
							.append
							(	$('<tr class="ui-widget-header">')
								.append( $('<th>').text('Function') )
								.append( $('<th>').text('File') )
								.append( $('<th>').text('Line') )
							)
						)
						.append( tbody = $('<tbody>') );

						errorMessage	= children.eq(1).text();
						let q0			= errorMessage.indexOf('\'');
						let q1			= errorMessage.lastIndexOf('\'');
						if(q0 >= 0 && q1 >= 0)
							errorMessage	= errorMessage.slice(q0+1, q1);

						_.each
						(	children.eq(2).text().split('\n'),
							function(line)
							{
								let	call;
								let file;
								let lineNumber;
								let match	= /\s*at\s+(.*)\s+in\s+(.*):line\s+(.*)/.exec(line);
								if(match)
								{
									call		= match[1];
									file		= match[2];
									lineNumber	= match[3];
								}
								else
								{
									match	= /\s*at\s+(.*)/.exec(line);
									if(match)
									{
										call		= match[1];
										file		= String.empty;
										lineNumber	= String.empty;
									}
								}

								let pos	= file.lastIndexOf('\\');
								if(pos >= 0) file = file.substr(pos+1);

								tbody.append
								(	$('<tr>')
									.append( $('<td>').text(call) )
									.append( $('<td>').text(file) )
									.append( $('<td>').text(lineNumber) )
								);

								stackClip += '\r\n' + call + '\t' + file + '\t' + lineNumber;
							}
						);
					}
				}
				catch(e)
				{
					errorMessage	= txt;
				}
			}
			else if (xhr.status === 0)
			{
				errorMessage = 'Browser cannot send a message out to the server.';

				if (window.location.hostname === 'localhost')
					errorMessage += ' Restart the app from Visual Studio.';
			}
			else
				errorMessage = 'No error message was supplied.';

			let clip			= 'Operation: '		+ service + '/' + operation + '\r\n'
								+ '\r\nStatus: '	+ xhr.statusText + '(' + xhr.status + ')'
								+ '\r\nMessage: '	+ errorMessage
								+ '\r\n\r\n'		+ stackClip;

			let	display	= $('<div class="error">')
			.append
			(	$('<div class="message">')
				.append
				(	$('<div>')
					.append
					(	$('<table>')
						.append
						(	$('<tbody>')
							.append
							(	$('<tr>')
								.append( $('<th>').text('Operation') )
								.append( $('<td>').text(service + '.' + operation) )
							)
							.append
							(	$('<tr>')
								.append( $('<th>').text('Status') )
								.append( $('<td>').text(xhr.statusText + ' (' + xhr.status + ')') )
							)
							.append
							(	$('<tr>')
								.append( $('<th>').text('Message') )
								.append( $('<td>').text(errorMessage) )
							)
						)
					)
				)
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
					.append( $('<textarea>').text(clip) )
				)
			)
			.append($('<div class="scrollable">').append(table) );


			Dialogs.message
			(	'Unexpected Return From Server',
				display,
				{ width: 1000, className: 'ajax-error' }
			);
		}
		//#endregion
		//#region _notAuthenticated
		function _notAuthenticated()
		{
			MasterLogin.showDialog('Not logged in', $.noop);
		}
		//#endregion
		//#region _notAuthorized
		function _notAuthorized()
		{
			Dialogs.message('Not authorized', 'Your credentials do not allow access to this feature');
		}
		//#endregion

		//#region Ajax
		/*
		 *	@description	Calls a web service  /Services/[service].svc/[operation]
		 *					The default call is async and includes its own error callback to
		 *					display the error or upon a 401 or 403, deal with authentication/authorization.
		 *	@param {string}	service		name of the service
		 *	@param {string}	operation	function to call within that service
		 *	@param {object} args		data to send to the server. It will be converted to JSON
		 *  @param {any}	options		object		options to the $.ajax call
		 */
return	function Ajax<T>(service, operation, args?, options?:JQueryAjaxSettings)
		{
			return $.Deferred<T>(function(defer)
			{
				$.ajax
				(
					$.extend
					(
						{
							type:			'POST',
							url:			'Services/' + service + '.svc/' + operation,
							contentType:	'application/json',
							dataType:		'json',
							data:			JSON.stringify( args ),
							async:			true,
							beforeSend:		function(request)
							{
								request.setRequestHeader('X-ClientSessionToken', Access.getSessionToken());
							},
							complete: function(xhr)
							{
								let token = xhr.getResponseHeader('X-NewClientSessionToken');

								if(token)
									Access.refreshSessionToken(token);
							}
						},
						options
					)
				)
				.done
				(	function done(data, textStatus, jqXHR)
					{
						defer.resolve(data, textStatus, jqXHR);
					}
				)
				.fail
				(	function fail(jqXHR, status, errorThrown)
					{
						if(status === 'parsererror' && jqXHR.responseText === '')
						{
							jqXHR.responseJSON	= null;
							jqXHR.status		= 200;

							defer.resolve(null, 'success', jqXHR);
						}
						else
						{
							switch (jqXHR.status)
							{
								case 401:	_notAuthenticated();						break;
								case 403:	_notAuthorized();							break;
								default:	_errorBox(jqXHR, service, operation);		break;
							}

							defer.reject(jqXHR, status, errorThrown);
						}
					}
				);
			}).promise();
		};
		//#endregion
	}
)();
