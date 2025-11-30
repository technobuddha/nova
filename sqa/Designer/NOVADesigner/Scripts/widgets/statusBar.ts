interface JQueryElizaNamespace
{
	statusBar: JQueryUI.Widget;
}

interface JQuery
{
	statusBar:
	{
		():																					JQuery;
		(options: Widget.StatusBar.Options):												JQuery;
		(command: 'title',					text: string):									JQuery;
		(command: 'errorMessage',			text: string):									JQuery;
		(command: 'clipboard'):																JQuery;
		(command: 'clipboard',				type: string, object: any, message?: string):	JQuery;
		(command: 'initializeClipboard',	type: string):									JQuery;
		(...args: any[]):																	void;
	}
}

namespace Widget.StatusBar
{
	export interface Options
	{
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		title(text: string):																	void;
		errorMessage(text: string):																void;
		clipboard(type?: string, object?: InternalClipboard.Clipboard, message?: string):		void;
		initializeClipboard():																	void;
	}

	//#region _typeName
	const	_typeName	=
	{
		modules:			'Module',
		moduleComponents:	'Component',
		definitions:		'Definition',
		applications:		'Application',
	};
	//#endregion

	//#region statusBar
	$.widget
	(	'eliza.statusBar',
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('statusBar')
				.append( $('<span class="section title">') )
				.append( $('<span class="section errorMessage">') )
				.append( $('<span class="section">').dispatchIndicator() )
				//#region clipboard
				.append
				(	$('<span class="section clipboard">')
					.append
					(	$('<span class="ui-icon ui-icon-clipboard">')
						.clickable()
						//#region on click
						.on
						(	'click',
							function(event)
							{
								event.stopPropagation();

								$('<ul>').popupMenu( { anchor: $(this), my: 'right bottom', at: 'right top' } )
								//#region export clipboard
								.popupMenu
								(	'addMenu',
									{	icon:		'ui-icon-copy',
										text:		'Export Clipboard….',
										enabled:	$(this).hasClass('ui-state-active-text'),
										//#region onClick
										onClick:	function()
										{
											Dialogs.form
											(
												{
													title:		'Export Clipboard',
													noCancel:	true,
													form:
													{
														labelWidth:		0,
														columnWidth:	666,
														rows:
														[
															{
																columns:
																[
																	UI.Field.label
																	(	'Press Ctrl+C to copy to the system clipboard',
																		{}
																	)
																]
															},
															{
																columns:
																[
																	UI.Field.textarea
																	(	InternalClipboard.exportClipboard(),
																		{
																			name:			'clipboard',
																			readonly:		true,
																			autoSelect:		true
																		}
																	)
																]
															}
														]
													}
												}
											);
										}
										//#endregion
									}
								)
								//#endregion
								//#region import clipboard
								.popupMenu
								(	'addMenu',
									{	icon:		'ui-icon-clipboard',
										text:		'Import Clipboard….',
										enabled:	true,
										//#region onClick
										onClick:	function()
										{
											Dialogs.form
											(
												{
													title:		'Import Clipboard',
													form:
													{
														labelWidth:		0,
														columnWidth:	666,
														rows:
														[
															{
																columns:
																[
																	UI.Field.textarea
																	(	String.empty,
																		{
																			name:			'clipboard',
																			required:		true,
																			placeholder:	'Paste clipboard export here',
																			validator:		function(control)
																			{
																				if(InternalClipboard.validateExportedClipboard(control.val()))
																					return null;
																				else
																					return 'Clipboard export is not validly formatted.';
																			}
																		}
																	)
																]
															}
														]
													},
													onOK:		function(form)
													{
														InternalClipboard.copyExportedClipboard(form.find('[name=clipboard]').val());
													},
												}
											);
										}
										//#endregion
									}
								)
								//#endregion
								//#region clear clipboard
								.popupMenu
								(	'addMenu',
									{	icon:		'ui-icon-cancel',
										text:		'Clear Clipboard',
										enabled:	$(this).hasClass('ui-state-active-text'),
										//#region onClick
										onClick:	function()
										{
											InternalClipboard.clear();
										}
										//#endregion
									}
								)
								//#endregion
								.focus();
							}
						)
						//#endregion
					)
				)
				//#endregion
				.append( $('<span class="section version">').text('Development') )
				;

				Configuration.Service.version()
				.done
				(	function(version)
					{
						element.find('.version').text(version);
					}
				);
			},
			//#endregion
			//#region title
			title:							function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children('.title').text(text);
			},
			//#endregion
			//#region errorMessage
			errorMessage:					function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children('.errorMessage').text(text);
			},
			//#endregion
			//#region clipboard
			clipboard:						function(type?, object?, message?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(type && object)
				{
					let q		= object.items.length;

					let iconElement = element.find('.clipboard .ui-icon');

					iconElement.addClass('ui-state-active-text').attr('title', _typeName[type] || type);
					Bubble.show
					(
						{
							my:			'right bottom',
							at:			'right top',
							of:			iconElement,
							contents:	$('<div>').text(q + ' ' + (_typeName[type] || type).quantity(q) + (message || ' copied to clipboard'))
						}
					);
				}
				else
					element.find('.clipboard .ui-icon').removeClass('ui-state-active-text').removeAttr('title');
			},
			//#endregion
			//#region initializeClipboard
			initializeClipboard:		function(type?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(type)
					element.find('.clipboard .ui-icon').addClass('ui-state-active-text').attr('title', _typeName[type] || type);
				else
					element.find('.clipboard .ui-icon').removeClass('ui-state-active-text').removeAttr('title');
			},
			//#endregion
		}
	);
	//#endregion

	$(document)
	//#region on focus caretin (of [title])
	.on
	(	'focus caretin',
		'[title]',
		function(event)
		{
			$('.statusBar').statusBar('title', $(event.target).attr('title'));
		}
	)
	//#endregion
	//#region on focus caretin (of [errorMessage])
	.on
	(	'focus caretin',
		'[errorMessage]',
		function(event)
		{
			$('.statusBar').statusBar('errorMessage', $(event.target).attr('errorMessage'));
		}
	)
	//#endregion
	//#region on blur caretout (of [title])
	.on
	(	'blur caretout',
		'[title]',
		function()
		{
			$('.statusBar').statusBar('title', String.empty);
		}
	)
	//#endregion
	//#region on blur caretout (of [errorMessage])
	.on
	(	'blur caretout',
		'[errorMessage]',
		function()
		{
			$('.statusBar').statusBar('errorMessage', String.empty);
		}
	);
	//#endregion
}
