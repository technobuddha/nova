namespace Dialogs
{
	//#region ProgressDialog
	class ProgressDialog
	{
		constructor(title: string, max: number)
		{
			this.dialog =
			$('<div>').attr('title', title)
			.append
			(	$('<div class="progress">').css('height', '25px')
				.progressbar( { value: 0, max: max } )
			)
			.dialog
			(
				{
					dialogClass:	'no-close',
					closeOnEscape:	false,
					modal:			true
				}
			);

			this.progress	= this.dialog.find('.progress');
		}

		private		dialog:				JQuery;
		private		progress:			JQuery;

		public		bump(step?: number)
		{
			step = step ? step : 1;
			this.progress.progressbar('value', this.progress.progressbar('value') + 1);
		}

		public		close()
		{
			this.dialog.dialog('destroy').remove();
		}
	};
	//#endregion

	//#region loading
	export function loading(message: JQuery | string, autoOpen?: boolean)
	{
		if(_.isNil(autoOpen))	autoOpen = true;
		let dialog = $('<div title="Loading…">')
		.append
		(	$('<div>').css({ float: 'left', height: 75, width: 40})
			.append( $('<img src="/Images/hourglass.png" width="40" height="75">') )
		)
		.append
		(	$('<div>').css({ float: 'left', height: 75, width: 125, 'vertical-align': 'middle', 'margin-left': 10, 'margin-top': 28})
			.append(message)
		)
		.dialog({ modal: true, height: 150, width: 215, dialogClass: 'no-close', autoOpen: autoOpen });

		return dialog;
	}
	//#endregion
	//#region confirm
	interface ConfirmOptions
	{
		message:							JQuery | string,
		title:								string;
		width?:								number;
		height?:							number;
		className?:							string;
		appendTo?:							string;
		onOK?:								(form: JQuery) => void;
		onCancel?:							(form: JQuery) => void;
	}

	export function confirm(options: ConfirmOptions): JQueryPromise<JQuery>
	{
		return $.Deferred<JQuery>(function(defer)
		{
			$('<div>').attr('title', options.title)
			.append(options.message)
			.dialog
			(
				{
					modal:			true,
					width:			options.width	|| 600,
					height:			options.height,
					dialogClass:	'no-close' + (options.className ? ' ' + options.className : ''),
					appendTo:		options.appendTo,
					buttons:
					[
						{
							id:				'buttonOK',
							icons:			{ primary: 'ui-icon-check' },
							showText:		false,
							click:			function()
							{
								$(this).dialog('close');
								if(options.onOK) options.onOK.call(this);
								defer.resolve($(this));
								$(this).remove();
							}
						},
						{
							id:			'buttonCancel',
							icons:		{ primary: 'ui-icon-close' },
							showText:	false,
							click:		function()
							{
								$(this).dialog('close');
								if(options.onCancel) options.onCancel.call(this);
								defer.reject();
								$(this).remove();
							}
						}
					],
					beforeClose:	function(event)
					{
						// the cancel button's click event is not fired on esc...
						if (event.keyCode === $.ui.keyCode.ESCAPE)
						{
							$(this).closest('.ui-dialog').find('#buttonCancel').trigger('click');
						}
						return true;
					}
				}
			);
		}).promise();
	}
	//#endregion
	//#region message
	interface MessageOptions
	{
		width?:									number;
		className?:								string;
		callback?:								(form: JQuery) => void;
	}

	export function message(title: string, message: string | JQuery, options?: MessageOptions)
	{
		return $.Deferred<void>(function(defer)
		{
			$('<div class="modalmessage">').attr('title', title)
			.append(message)
			.dialog
			(
				{
					modal:			true,
					width:			options && options.width || 400,
					dialogClass:	'no-close' + (options && options.className ? ' ' + options.className : ''),
					buttons:
					[
						{
							id:				'buttonOK',
							icons:			{ primary: 'ui-icon-check' },
							showText:		false,
							click:			function()
							{
								$(this).dialog('close');
								if(options && options.callback)
									options.callback.call(this);
								defer.resolve();
								$(this).remove();
							}
						}
					],
					beforeClose:	function(event)
					{
						// the OK button's click event is not fired on esc...
						if (event.keyCode === $.ui.keyCode.ESCAPE)
						{
							$(this).closest('.ui.dialog').find('#buttonOK').trigger('click');
						}
						return true;
					}
				}
			);
		}).promise();
	}
	//#endregion
	//#region progress
	export function progress(title: string, max: number): ProgressDialog
	{
		return new ProgressDialog(title, max);
	}
	//#endregion
	//#region form
	interface FormOptions
	{
		title:												string;
		buttons?:											Array<JQueryUI.DialogButtonOptions>;
		onOK?:												(form?: JQuery) => void;
		onCancel?:											(form?: JQuery) => void;
		disabled?:											boolean;
		noCancel?:											boolean;
		custom?:											JQuery;
		form?:												UI.Form.UIForm;
		className?:											string;
		dialogClass?:										string;
		paneOptions?:										Widget.Pane.Options;
		width?:												number;
		height?:											number;
		autoOpen?:											boolean;
		minWidth?:											number;
		minHeight?:											number;
		maxWidth?:											number;
		maxHeight?:											number;
		open?:												(event?: JQueryEventObject, ui?: any) => void;
		contentBeforeButtons?:								JQuery;	// elements that are inserted to the left of the OK and Cancel buttons, side by side with the ui-dialog-buttonset div
	}

	export function form(options: FormOptions)
	{
		return $.Deferred<JQuery>(function(defer)
		{
			//#region buttons
			let buttons	=	[];

			if(options.buttons)
				buttons.push(options.buttons);

			if(!options.disabled)
			{
				buttons.push
				(
					{
						id:				'buttonOK',
						icons:			{ primary: 'ui-icon-check' },
						showText:		false,
						click:			function()
						{
							let pane	= $(this).children('.pane');

							if(options.onOK) options.onOK.call(pane, $(pane));
							defer.resolve(pane);
							$(this).dialog('destroy').remove();
						}
					}
				);
			}

			if(!options.noCancel)
			{
				buttons.push
				(
					{
						id:			'buttonCancel',
						icons:		{ primary: 'ui-icon-close' },
						showText:	false,
						click:		function()
						{
							let pane	= $(this).children('.pane');

							if(options.onCancel)	options.onCancel.call(pane, pane);
							defer.reject(pane);
							$(this).dialog('destroy').remove();
						}
					}
				);
			}
			//#endregion
			//#region form
			let	form;

			if(options.custom)
				form = options.custom;
			else
			{
				if(!options.form.columnWidth)	options.form.columnWidth	= 400;
				form = UI.Form.create(options.form);
			}
			//#endregion

			$('<div>')
			.addClass(options.className)
			.addClass('form-dialog')
			.attr('title', options.title)
			.append
			(	$('<div>').pane(options.paneOptions)
				.on
				(	'update',
					function()
					{
						$(this).pane('option', 'dirty', 'true');
					}
				)
				.append( form )
			)
			.dialog
			(
				{
					modal:			true,
					width:			options.width || 720,
					height:			options.height,
					dialogClass:	'no-close' + (options.dialogClass ? ' ' + options.dialogClass : ''),
					buttons:		buttons,
					autoOpen:		_.isNil(options.autoOpen) ? true : options.autoOpen,
					minWidth:		options.minWidth,
					minHeight:		options.minHeight,
					maxWidth:		options.maxWidth,
					maxHeight:		options.maxHeight,
					open:			options.open,
					beforeClose:	function(event)
					{
						// the cancel button's click event is not fired on esc...
						if(event.keyCode === $.ui.keyCode.ESCAPE)
						{
							$('#buttonCancel').trigger('click');
						}
						return true;
					}
				}
			)
			.on
			(	'errorChange',
				function()
				{
					if($(this).find('[errorID]').length)
						$(this).closest('.ui-dialog').find('#buttonOK').button('disable');
					else
						$(this).closest('.ui-dialog').find('#buttonOK').button('enable');
				}
			);

			if(form.find('[errorID]').length > 0)
				form.closest('.ui-dialog').find('#buttonOK').button('disable');

			if (options.contentBeforeButtons)
				form.closest('.ui-dialog').find('.ui-dialog-buttonpane').addClass('additionalHTML').prepend(options.contentBeforeButtons);
		}).promise();
	}
	//#endregion

	/**
	 * Creates a JQuery element that contains a checkbox with label which is intended
	 * for the ui_dialog-buttonpane of a dialog. Supported by FormOptions.contentBeforeButtons
	 * @param label - HTML label for the checkbox
	 * @param name - the Name attribute on the checkbox. Use to get to the data.
	 * @param checkedState - Initial state of the checkbox.
	 */
	export function createCheckboxForButtonPane(label: string, name: string, checkedState: boolean): JQuery
	{
		let checkboxbutton: JQuery = null;
		let container = $('<div>').addClass('buttonpane-checkboxcontainer').append(
						checkboxbutton = $('<input>').attr('type', 'checkbox').attr('name', name).attr('value', 'on').prop('checked', checkedState).uniqueId(),
						$('<label>').attr('for', checkboxbutton.attr('id')).html(label)
					);
		return container;
	}

	//#region action
	interface ActionButton extends JQueryUI.DialogButtonOptions
	{
		action?:					string;
		id?:						string;
	}

	interface ActionOptions	extends JQueryUI.DialogOptions
	{
		title:						string;
		message:					string | JQuery;
		buttons:					Array<ActionButton>;
		cancel?:					ActionButton;
		className?:					string;
	}

	/*
		*	@description		Displays a dialog box with custom action buttons
		*	@oaram {object}		options:	see http://api.jqueryui.com/dialog/l with the following additions/exceptions:
		*							{string}	className		a class name to add to the dialog
		*							{array}		buttons			see http://api.jqueryui.com/dialog/#option-buttons - additional parameters are:
		*														{string}	action		Code returned by the dialog when the button is pressed
		*							{object}	cancel			options for the cancel button, if null then no cancel button is displayed
		*							{boolean}	closeOnEscape	see http://api.jqueryui.com/dialog/#option-closeOnEscape
		*														The escape key causes a fail return, with the action of 'escape'
		*	@returns {promise}	done(action, element)	A button was clicked
		*						fail(action, element)	The cancel button was clicked, or the escape key was pressed
		*							{string}	action		The 'action' code assigned to the button being pressed
		*							{jQuery}	dialog		The dialog element
		*/
	export function action(options: ActionOptions): JQueryPromise<string>
	{
		return $.Deferred<string>(function(defer)
		{
			let	firstID		= null;
			options			= $.extend
			(	true,
				{
					modal:			true,
					width:			400,
					className:		String.empty,
					buttons:		[],
					appendTo:		null,
					closeOnEscape:	true,
					cancel:
					{
						action:		'cancel',
						showText:	true,
						text:		'Cancel',
						icons:		{ primary: 'ui-icon-close' },
						click:		null
					},
					open:			function()
					{
						$(this).closest('.ui-dialog')
						.on
						(	'keypress',
							function(event)
							{
								if(event.which === Keycode.enter)
								{
									if(!($(document.activeElement).hasClass('ui-button')))
									{
										if(firstID)
										{
											let button	= $('#' + firstID);
											if(button.length && button.button('option', 'disabled') === false)
												button.trigger('click');
										}
									}
								}
							}
						);
					},
					beforeClose:	function(event)
					{
						if(event.which === Keycode.escape)
						{
							$(this).closest('.ui-dialog').find('button[action=cancel]').trigger('click');
							defer.reject('escape', $(this));
						}
					}
				},
				options
			);

			$.each
			(	options.buttons,
				function(i, button)
				{
					let click	= button.click;

					if(click)
					{
						button.click = function()
						{
							click.call(this);
							defer.resolve(button.action, $(this));
							$(this).dialog('destroy').remove();
						};
					}
					else
					{
						button.click = function()
						{
							defer.resolve(button.action, $(this));
							$(this).dialog('destroy').remove();
						};
					}

					if(firstID === null)
					{
						if(button.id)
							firstID	= button.id;
						else
							firstID	= button.id = $.uniqueId();
					}
				}
			);

			if(options.cancel)
			{
				let button	= options.cancel;
				let click	= button.click;
				if(click)
				{
					button.click = function()
					{
						click.call(this);
						defer.reject(button.action, $(this));
						$(this).dialog('destroy').remove();
					};
				}
				else
				{
					button.click = function()
					{
						defer.reject(button.action, $(this));
						$(this).dialog('destroy').remove();
					};
				}

				options.buttons.push(button);

				if(firstID === null)
				{
					if(button.id)
						firstID	= button.id;
					else
						firstID	= button.id = $.uniqueId();
				}
			}
			options.dialogClass	= 'no-close ' + options.className;

			$('<div>')
			.attr('title', options.title)
			.append( options.message )
			.dialog(options);
		}).promise();
	}
	//#endregion
	//#region messageBox
	interface MessageBoxOptions
	{
		title?:								string;
		message?:							string;
		width?:								number;
		height?:							number;
		buttons?:							{ ok?: boolean, cancel?: boolean };
		onOK?:								(form: JQuery) => void;
		onCancel?:							(form: JQuery) => void;
		appendTo?:							string;
		className?:							string;
		closeOnEscape?:						boolean;
		checkbox?:
		{
			label:							string;
			checked:						boolean;
		}
	}

	interface MessageBoxResult
	{
		checked:	boolean;
	}

	export function messageBox(options: MessageBoxOptions): JQueryPromise<MessageBoxResult>
	{
		options	= $.extend
		(	true,
			{
				width:			600,
				title:			'MessageBox',
				message:		'Your message goes here',
				buttons:		{ ok: true, cancel: true }
			},
			options
		);

		return $.Deferred<MessageBoxResult>(function(defer)
		{
			let body		= $('<div>').append(options.message);
			let checkboxID	= $.uniqueId();
			let okID		= $.uniqueId();
			let cancelID	= $.uniqueId();

			if(options.checkbox)
			{
				body
				.append
				(	$('<div class="checkbox">')
					.append( $('<input type="checkbox">').prop('id', checkboxID).prop('checked', options.checkbox.checked) )
					.append( $('<label>').attr('for', checkboxID).text(options.checkbox.label) )
				);
			}

			let buttons	= [];

			if(options.buttons.ok)
			{
				buttons.push
				(
					{
						id:				okID,
						icons:			{ primary: 'ui-icon-check' },
						showText:		false,
						click:			function()
						{
							$(this).dialog('close');

							let result: MessageBoxResult	= { checked: false };
							if(options.checkbox)
								result.checked	= $(`#${checkboxID}`).prop('checked');

							if(options.onOK)
								options.onOK.call(result);
							defer.resolve(result);
							$(this).dialog('destroy').remove();
						}
					}
				);
			}

			if(options.buttons.cancel)
			{
				buttons.push
				(
					{
						id:				cancelID,
						icons:			{ primary: 'ui-icon-close' },
						showText:		false,
						'class':		'cancel',
						click:			function()
						{
							$(this).dialog('close');
							if(options.onCancel)
								options.onCancel.call(this);
							defer.reject();
							$(this).dialog('destroy').remove();
						}
					}
				);
			}

			$('<div>').attr('title', options.title)
			.append(body)
			.dialog
			(
				{
					modal:			true,
					width:			options.width,
					height:			options.height,
					dialogClass:	'no-close messageBox' + (options.className ? ' ' + options.className : ''),
					appendTo:		options.appendTo,
					buttons:		buttons,
					closeOnEscape:	options.closeOnEscape,
					beforeClose:	function(event)
					{
						// the cancel button's click event is not fired on esc...
						if (event.keyCode === $.ui.keyCode.ESCAPE)
						{
							$(this).closest('.ui-dialog').find('button.cancel').trigger('click');
						}
						return true;
					}
				}
			);
		}).promise();
	}
	//#endregion
}