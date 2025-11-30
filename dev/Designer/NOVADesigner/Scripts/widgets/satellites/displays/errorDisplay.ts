interface JQueryElizaNamespace
{
	errorDisplay: JQueryUI.Widget;
}

interface JQuery
{
	errorDisplay(...args: any[]): any;
}

namespace Widgets
{
	$.widget
	(	'eliza.errorDisplay',
		$.eliza.display,
		{
			//#region options
			options:
			{
				title:				'Errors',
				icon:				'eliza-icon-warning',
				sortBy:				'errorID',
				sortOrder:			'desc',
				supportsPageTheme:	true
			},
			//#endregion
			_executingClick:	false,
			//#region _create
			_create:		function()
			{
				let widget		= this;
				let element		= widget.element;

				widget._super();
				widget.interval	= null;
				widget.errors	= {};

				element
				.addClass('errorDisplay')
				.attr('auto-restore', 'true')
				.append( $('<div class="contents ui-widget-content">') );
			},
			//#endregion
			//#region pageCreated
			pageCreated:			function(pageState)
			{
				let widget			= this;

				widget._super(pageState);

				let element			= widget.element;
				let contents		= element.find('.contents');
				let panel			= $('<div class="panel ui-widget-content">').attr('for', pageState.id)
				.append
				(	$('<div class="header ui-state-default">')
					.append
					(	$('<span>'),
						$('<span>').text('Document'),
						$('<span>').text('Error'),
						$('<span>')
					)
				)
				.append( $('<div class="errorList">') )
				.hide();

				contents.append(panel);

				widget.errors[pageState.id]	= {};

				pageState
				//#region on PAGE:activated
				.on
				(	'PAGE:activated',
					function()
					{
						contents.children().each
						(	function()
							{
								$(this).toggle( $(this).attr('for') === pageState.id );
							}
						);

						if(widget.interval)
							clearInterval(widget.interval);
						widget.interval = setInterval(function() { widget._scan(pageState, panel); }, 2000);

						widget._updateTitle(_.size(widget.errors[pageState.id]));
					}
				)
				//#endregion
				//#region on PAGE:deactivated
				.on
				(	'PAGE:deactivated',
					function()
					{
						contents.children().hide();

						if(widget.interval)
							clearInterval(widget.interval);
						widget.interval = null;

						widget._updateTitle(0);
					}
				)
				//#endregion
				//#region on PAGE:closed
				.on
				(	'PAGE:closed',
					function()
					{
						panel.remove();
						widget._updateTitle(0);

						delete widget.errors[pageState.id];

						if(widget.interval)
							clearInterval(widget.interval);
						widget.interval = null;

						pageState.destroy();
					}
				);
				//#endregion
			},
			//#endregion
			//#region _scan
			_scan:					function(pageState, panel)
			{
				let widget		= this;
				let element		= widget.element;
				let page		= pageState.page;
				let id			= pageState.id;
				let target		= panel.find('.errorList');
				let errors		= widget.errors[id];
				let errorOrder	= _.values(errors).sort(function(a: any, b: any) { return b.id - a.id; });

				_.each(errors, function(error) { error.found = false; } );

				page.find('[errorID]').addBack('[errorID]').each
				(	function()
					{
						let control				= $(this);
						let errorID				= +control.attr('errorID');
						let errorMessage		= control.attr('errorMessage');
						let errorSeverity		= control.attr('errorSeverity');
						let title				= null;
						let uiD					= control.closest('.ui-dialog');

						if (uiD.length)
							title = uiD.find('.ui-dialog-title').text();
						else
						{
							let sheet = control.closest('.sheet');

							if (sheet.length)
								title = sheet.find('.header>.title').text();
							else
							{
								let pane = $(control).closest('.pane');

								if (pane.length)
									title = pane.pane('option', 'title');
							}
						}

						if
						(	!(errorID in errors)
						||	errors[errorID].message		!== errorMessage
						||	errors[errorID].severity	!== errorSeverity
						||	errors[errorID].title		!== title
						)
						{
							let	controlID	= $(control).prop('id');
							errors[errorID]	= { id: errorID, 'for': controlID, message: errorMessage, severity: errorSeverity, title: title, found: true };

							let error =
							(	$('<div class="errorItem">')
								.prop('id',				'error-' + errorID)
								.attr('errorSeverity',	errorSeverity)
								.attr('errorMessage',	errorMessage)
								.attr('document',		title)
								.append
								(	$('<span>').append( $('<img>').attr('src', 'Images/Errors/' + errorSeverity + '.png') ),
									$('<span>').text(title),
									$('<span>').text(errorMessage)
								)
								.on
								(	'click',
									function()
									{
										if (widget._executingClick)
											return;
										widget._executingClick = true;
										//let err = $('[id="' + widget.errors[id].target + '"]');
										let	err	= $('#' + controlID);

										if(err.length)
										{
											let sheet	= err.closest('.sheet');
											let pane	= err.closest('.pane');
											let doFocus	= true;

											if(sheet.length)
											{
												if(sheet.hasClass('minimized'))
													sheet.trigger('restore');

												doFocus	= false;
											}
											else
											if(pane.length)
											{
												pane.pane('showElement', err).closest('.page').page('showPane', pane);
											}

											err.scrollintoview();

											//Wait for scrolinto view to do it's thing
											Delay
											(	function()
												{
													if (err.stateAware('instance'))
													{
														err.stateAware('showError', element, doFocus)
															.always(() => widget._executingClick = false);
													}
													else
														Errors.animateErrorSelection(element, err, doFocus, () => widget._executingClick = false);
												},
												250
											);
										}
									}
								)
							);

							let current	= target.find('#error-' + errorID);
							if(current.length)
							{
								if
								(	current.attr('errorSeverity')	!== errorSeverity	||
									current.attr('errorMessage')	!== errorMessage	||
									current.attr('document')		!== title
								)
								{
									current.replaceWith(error);
								}
							}
							else
							{
								let index	= _.sortedIndexBy(errorOrder, errorID, function(value: any) { return value.id; });
								if(index >= errorOrder.length)
								{
									target.prepend(error);
									errorOrder.push(errors[errorID]);
								}
								else
								{
									$('#error-' + (<any>errorOrder[index]).id).after(error);
									errorOrder.splice(index, 0, errors[errorID]);
									//errorIDs.splice(index, 0, errorMessage.toLowerCase());
								}
							}
						}
						else
							errors[errorID].found	= true;
					}
				);

				_.each
				(	_.filter(_.keys(errors), function(errorID) { return errors[errorID].found === false; }),
					function(errorID)
					{
						delete errors[errorID];

						$('#error-' + errorID).remove();
					}
				);

				widget._updateTitle(_.size(errors));
			},
			//#endregion
			//#region _updateTitle
			_updateTitle:		function(count)
			{
				let widget	= this;

				widget._setOption('title', count > 0 ? 'Errors (' + count + ')' : 'Errors');
			},
			//#endregion
		}
	);
}
