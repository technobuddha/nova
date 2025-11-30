namespace Widget.ModuleComponentMenu
{
	export interface Options extends Widget.StateAware.Options
	{
	}

	export interface Widget		extends Widget.StateAware.Widget
	{
		options:								Options;

		_target(node: JQuery, command: string):	void;
	}

	$.widget
	(	'eliza.moduleComponentMenu',
		$.eliza.stateAware,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				widget._super();

				element
				.addClass('moduleComponentMenu')
				.append
				(	$('<div name="menu" class="ui-icon eliza-icon-menu">')
					.append( $('<div class="lock">') )
					//#region on click
					.on
					(	'click',
						function(event)
						{
							event.stopPropagation();
							event.preventDefault();

							$(document.activeElement).trigger('blur');

							if(!(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
							{
								let menu			= $('<ul>').popupMenu(	{ anchor: $(this), theme: widget.pageState.theme } );
								let component		= element.closest('.moduleComponent');
								let componentType	= component.attr('type');
								let menuOptions		= component.moduleComponent('option');
								let canLock			= Permissions.lock;
								let isReadOnly		= component.hasClass('readonly');
								let isLocked		= component.hasClass('locked');
								let isLanguageLocked = element.closest('.languageLocked').length > 0;
								let hasChildLock	= component.find('.locked').length > 0;
								let hasChildError	= component.find('[errorID][errorSeverity=error]').length > 0;
								let inCase			= component.parent().closest('.moduleComponent').is('[type=moduleCase],[type=moduleSelect]');
								let inLockedCase	= component.parent().closest('.moduleComponent').is('[type=moduleCase].locked,[type=moduleSelect].locked');

								//#region Select
								if(menuOptions['select'] && !component.closest('.assembly').hasClass('right'))	// select is limited to the left side
								{
									menu.popupMenu
									(	'addMenu',
										{	icon:		component.hasClass('selected') ? 'ui-icon-close'	: 'ui-icon-check',
											text:		component.hasClass('selected') ? 'Deselect'		: 'Select',
											separator:	false,
											enabled:	component.parents('.selected').length === 0,
											onClick:	function()
											{
												if(component.hasClass('selected'))
													component.removeClass('selected');
												else
												{
													component.find('.selected').removeClass('selected');
													component.addClass('selected');
												}

												element.closest('.pane').pane('toolbar');
											}
										}
									);
								}
								//#endregion
								//#region Edit
								if(menuOptions['edit'])
								{
									let items	=	[];

									if(menuOptions['copy'])
									{
										//#region Copy
										items.push
										(
											{	icon:		'ui-icon-copy',
												text:		'Copy',
												separator:	false,
												enabled:	!hasChildError,
												onClick:	() => widget._target(component, 'copy')
											}
										);
										//#endregion
									}

									if(widget.isEditable && menuOptions['copy'] && menuOptions['delete'])
									{
										//#region Cut
										items.push
										(	{	icon:		'ui-icon-scissors',
												text:		'Cut',
												separator:	false,
												enabled:	!isLocked && !hasChildLock && !hasChildError && !inLockedCase && !isLanguageLocked,
												onClick:	() => widget._target(component, 'cut')
											}
										);
										//#endregion
									}

									if(widget.isEditable && menuOptions['delete'])
									{
										//#region Delete
										items.push
										(
											{	icon:		'ui-icon-trash',
												text:		'Delete',
												separator:	false,
												enabled:	!isLocked && !hasChildLock && !inLockedCase && !isLanguageLocked,
												onClick:	() => widget._target(component, 'remove')
											}
										);
										//#endregion
									}

									if(items.length === 1)
										menu.popupMenu('addMenu', items[0]);
									else
									if(items.length > 1)
									{
										menu.popupMenu
										(	'addSubMenu',
											{	icon:		'ui-icon-clipboard',
												text:		'Edit',
												separator:	false,
												enabled:	true,
												items:		items
											}
										);
									}
								}
								//#endregion

								//#region Locked
								if(menuOptions['lock'])
								{
									if(widget.isEditable && canLock && !inCase && !isLanguageLocked)
									{
										menu.popupMenu
										(	'addMenu',
											{
												icon:		isLocked ? 'ui-icon-unlocked' : 'ui-icon-locked',
												text:		isLocked ? 'Unlock' : 'Lock',
												separator:	false,
												enabled:	!inCase,
												onClick:	function()
												{
													$.Deferred(function(defer)
													{
														//TODO NOVA-1342
														// this test for errors is not ideal. It includes all children of the element.
														// The ideal test would be limited to the component and not the children.
														if(!isLocked && component.find('[errorID]').length)
														{
															Dialogs.confirm
															(
																{
																	title:		'Fix errors first',
																	message:	$('<p>').text('There are errors within this item or its children.')
																				.add( $('<p>').text('It is recommended that you resolve these errors before locking') )
																				.add( $('<p>').text('Do you still want to lock?') )
																}
															)
															.done(defer.resolve)
															.fail(defer.reject);
														}
														else
															defer.resolve();
													})
													.done
													(	function()
														{
															component.moduleComponent('lock', !isLocked);
															element.closest('.pane').pane('option', 'dirty', true);
														}
													);
												}
											}
										);
									}
								}
								//#endregion

								//#region Prompts
								if(menuOptions['prompts'])
								{
									if(widget.isEditable && widget.pageState.applicationType === 'speechApplication' && !isLanguageLocked)
									{
										menu.popupMenu
										(	'addSubMenu',
											{	icon:		'ui-icon-stop',
												text:		'Prompts',
												separator:	false,
												enabled:	true,
												items:
												[
													//#region Mark
													{	icon:		'ui-icon-locked',
														text:		'Mark',
														separator:	false,
														enabled:	component.find('[errorID]').length === 0 && component.find('.promptList.unmarked').length,
														onClick:	() => widget._target(component, 'mark')
													},
													//#endregion
													//#region Unmark
													{	icon:		'ui-icon-unlocked',
														text:		'Unmark',
														separator:	false,
														enabled:	component.find('.promptList.marked').length,
														onClick:	() => widget._target(component, 'unmark')
													},
													//#endregion
													//#region Auto-bind
													{	icon:		'ui-icon-bullet',
														text:		'Auto-bind',
														separator:	true,
														enabled:	component.find('[errorID]').length === 0 && component.find('.partially, .unbound').length &&
																	component.closest('.pane').find('[name=voiceTalent][lang=' + component.closest('.assembly').attr('lang') + ']').val(),
														onClick:	() => widget._target(component, 'autoBind')
													},
													//#endregion
													//#region Manual Binding
													{	icon:		'ui-icon-radio-on',
														text:		'Manual Binding',
														separator:	false,
														enabled:	component.find('[errorID]').length === 0 && component.find('.bound, .partially, .unbound').length &&
																	component.closest('.pane').find('[name=voiceTalent][lang=' + component.closest('.assembly').attr('lang') + ']').val(),
														onClick:	() => widget._target(component, 'manualBind')
													},
													//#endregion
													//#region Unbind
													{	icon:		'ui-icon-radio-off',
														text:		'Unbind',
														separator:	false,
														enabled:	component.find('[errorID]').length === 0 && component.find('.bound, .partially').length,
														onClick:	() => widget._target(component, 'unbind')
													},
													//#endregion
													//#region Generate Recording List
													{	icon:		'eliza-icon-output',
														text:		'Generate Recording List',
														separator:	false,
														enabled:	component.find('[errorID]').length === 0 && component.find('.unbound, .partially').length,
														onClick:	function()
														{
															let	moduleID	= +component.closest('.modulePane').attr('key');
															let language	= component.closest('.assembly').attr('lang');
															let voiceTalent	= component.closest('.modulePane').find(`[name=voiceTalent][lang="${language}"]`).val();
															let moduleName	= component.closest('.modulePane').find('[name=moduleName]').val();

															widget.pageState.page.applicationPage('componentRecordingList', component.moduleComponent('getValue'), moduleID, moduleName, voiceTalent);
														}
													},
													//#endregion
												]
											}
										);
									}
								}
								//#endregion

								if(menuOptions['preview'])
								{
									if((widget.pageState.applicationType === 'speechApplication') && !isLanguageLocked)
									{
										//#region Preview
										menu.popupMenu
										(	'addSubMenu',
											{	icon:		'eliza-icon-puzzle',
												text:		'Preview',
												separator:	false,
												enabled:	true,
												items:
												[
													//#region Start
													{	icon:		'eliza-icon-puzzle',
														text:		'Start with this',
														separator:	false,
														enabled:	true,
														onClick:	function() { widget.pageState.page.applicationPage('previewFrom', component.prop('id') );  }
													},
													//#endregion
													//#region Only
													{	icon:		'eliza-icon-puzzle',
														text:		'Only this',
														separator:	false,
														enabled:	true,
														onClick:	function() { widget.pageState.page.applicationPage('previewOne', component.prop('id') );  }
													}
													//#endregion
												]
											}
										);
										//#endregion
									}
								}

								if(menuOptions['review'])
								{
									menu.popupMenu
									(	'addMenu',
										{
											icon:		'eliza-icon-review-edit',
											text:		'Review Notes',
											separator:	false,
											enabled:	widget.pageState.isEditable || widget.pageState.isTesting || component.find('[reviewNotes]').length > 0,
											onClick:	function()
											{
												$('.reviewNotesDisplay').reviewNotesDisplay('editReviewNotes', widget.pageState.stripPrefix(component.prop('id')));
											}
										}
									);
								}

								menu.focus();
							}
							else
							if(event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
							{
								let component		= element.closest('.moduleComponent');
								let menuOptions		= component.moduleComponent('option');

								if(menuOptions.select && !component.closest('.assembly').hasClass('right'))
								{
									if(component.hasClass('selected'))
										component.removeClass('selected');
									else
									if(component.parents('.selected').length === 0)
									{
										component.find('.selected').removeClass('selected');
										component.addClass('selected');
									}
									element.closest('.pane').pane('toolbar');
								}
							}
						}
					)
					//#endregion
					//TODO NOVA-1347 we need the shortcut keys
					//#region on keydown
					//.on
					//(	'keydown',
					//	function(event)
					//	{
					//		if(event.which === Keycode.menu			&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
					//		{
					//			event.stopPropagation();
					//			event.preventDefault();
					//			element.find('[name=menu]').first().trigger('click');
					//		}
					//	}
					//)
					//#endregion
				)
				.append
				(	$('<div name="options" class="ui-icon ui-icon-gear">')
					.on
					(	'click',
						function(event)
						{
							let component	= element.closest('.moduleComponent');
							component.moduleComponent('optionsDialog');
						}
					)
				)
				.append
				(	$('<div name="transform" class="ui-icon ui-icon-lightbulb">')
					.on
					(	'click',
						function(event)
						{
							let menu		= $('<ul>').popupMenu(	{ anchor: $(this), theme: widget.pageState.theme } )
							let component	= element.closest('.moduleComponent');
							let items		= component.moduleComponent('transformMenu');

							event.stopPropagation();
							event.preventDefault();

							if(items.length)
							{
								_.each(items, (item) => menu.popupMenu('addMenu', item));
								menu.focus();
							}
						}
					)
				)
				.append
				(	$('<div name="test">')
					.on
					(	'click',
						function(event)
						{
							let component	= element.closest('.moduleComponent');
							let type		= component.attr('type');

							event.stopPropagation();
							event.preventDefault();

							if(type === 'conditionBlock' || type === 'loopBlock' || type === 'moduleCase' || type === 'otherwise')
							{
								if(component.hasClass('passed'))
									component.toggleClass('filtered');
							}
							else
							if(type !== 'note' && type !== 'goto')
							{
								if(component.hasClass('passed'))
									component.removeClass('passed').addClass('failed');
								else
								if(component.hasClass('failed'))
									component.removeClass('passed failed');
								else
									component.addClass('passed');

								component.trigger('tested');
								widget.pageState.fire('MODULECOMPONENT:tested');
							}
						}
					)
				)
				;
			},
			//#endregion
			//#region _target
			_target:						function(node, command)
			{
				$('.target').removeClass('target');
				node.addClass('target').closest('.assembly').assembly(command);
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	moduleComponentMenu: JQueryUI.Widget;
}

interface JQuery
{
	moduleComponentMenu(...args: any[]):		any;
}