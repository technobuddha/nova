namespace Widget.ModulesSheet
{
	export interface Options	extends Widget.Sheet.Options
	{
	}

	export interface Widget		extends Widget.Sheet.Widget
	{
		options:											Options;

		modulesLoaded:										Array<number>;
	}

	$.widget
	(	'eliza.modulesSheet',
		$.eliza.sheet,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Modules',
				icon:				'eliza-icon-modules',
				supportsPageTheme:	true,
			},
			//#endregion
			//#region _create
			_create:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.modulesLoaded	= new Array<number>();

				element
				.addClass('modulesSheet')
				.append( $('<div class="contents ui-widget-content">') );
			},
			//#endregion
			//#region override pageCreated
			pageCreated:			function(pageState)
			{
				let widget	= <Widget>this;

				widget._super(pageState);

				if(pageState.widgetName === 'applicationPage')
				{
					let element			= widget.element;
					let contents		= element.find('.contents');
					let page			= pageState.page;
					let panel			= $('<div class="panel">').attr('for', pageState.id).hide();
					let modulesLoading	= [];
					let modulesLoaded	= [];

					contents.append(panel);

					pageState
					//#region on PAGE:activated
					.on
					(	'PAGE:activated',
						function()
						{
							contents.children().each( function() { $(this).toggle( $(this).attr('for') === pageState.id ); } );
						}
					)
					//#endregion
					//#region on PAGE:deactivated
					.on
					(	'PAGE:deactivated',
						function()
						{
							contents.children().hide();
						}
					)
					//#endregion
					//#region on PAGE:setApplication PAGE:editable PAGE:readonly MODULE:created MODULE:imported MODULE:deleted MODULE:paste PAGE:saved PAGE:refresh
					.on
					(	'PAGE:setApplication PAGE:editable PAGE:readonly MODULE:created MODULE:imported MODULE:deleted MODULE:paste PAGE:saved PAGE:refresh',
						function()
						{
							let	application	= pageState.application;

							if(application instanceof Applications.FlowApplication)
							{
								interface ModuleData
								{
									id:					number;
									name:				string;
									order:				number;
									moduleType:			string;
									allowDel:			boolean;
									allowSort:			boolean;
								}

								let isEditable	= pageState.isEditable;

								//#region Build List of Modules
								let moduleList: Array<ModuleData>	=
								_.map
								(	application.Modules,
									function(reference: any)
									{
								return	{
											id:			reference.Reference,
											name:		reference.Name === null ? '[No Name]' : reference.Name,
											moduleType:	reference.Type,
											order:		reference.Order,
											allowDel:	isEditable,
											allowSort:	isEditable,
										};
									}
								).sort( function(a, b) { return a.order < b.order ? -1 : (a.order > b.order ? 1 : a.name.localeCompare(b.name)); } );

								if(application instanceof Applications.SpeechApplication)
								{
									moduleList.unshift
									(
										{
											id:			application.Outbound.Reference,
											name:		application.Outbound.Name,
											moduleType:	application.Outbound.Type,
											order:		0,
											allowDel:	false,
											allowSort:	false,
										}
									);

									moduleList.unshift
									(
										{
											id:			application.Inbound.Reference,
											name:		application.Inbound.Name,
											moduleType:	application.Inbound.Type,
											order:		0,
											allowDel:	false,
											allowSort:	false,
										}
									);
								}

								moduleList.unshift
								(
									{
										id:				application.Flow.Reference,
										name:			application.Flow.Name,
										moduleType:		application.Flow.Type,
										order:			0,
										allowDel:		false,
										allowSort:		false,
									}
								);
								//#endregion
								//#region Build Module Form
								let moduleForm: UI.Form.UIForm =
								{
									columnWidth:	550,
									labelWidth:		0,
									errorIndicator:	'row',
									rows:
									[
										{
											columns:
											[
												UI.Field.collection
												(	moduleList,
													{
														sortable:		true,
														pageState:		pageState.proxy,
														name:			'applicationModules',
														columnWidth:	[ 28, 28, 400 ],
														stripe:			true,
														addTooltip:		'Create module',
														//#region populate
														populate:		function(i, value)
														{
													return	{
																columns:
																[
																	//#region Copy
																	$('<span class="copy ui-icon ui-icon-copy" tabindex="0">')
																	.addClass(modulesLoaded.includes(+value.id) ? null : 'ui-state-disabled')
																	.attr('title', 'Copy ' + value.name + ' to the Clipboard')
																	.attr('moduleID', value.id)
																	.clickable()
																	.on
																	(	'click',
																		function()
																		{
																			if(!$(this).hasClass('ui-state-disabled'))
																				page.applicationPage('copyModule', value.id);
																		}
																	),
																	//#endregion
																	//#region Edit/View
																	$('<span class="edit ui-icon">')
																	.addClass(isEditable ? 'ui-icon-pencil' : 'eliza-icon-view')
																	.addClass(modulesLoading.includes(+value.id) || modulesLoaded.includes(+value.id) ? null : 'ui-state-disabled')
																	.attr('title', (isEditable ? 'Edit ' : 'View ') + value.name)
																	.attr('moduleID', value.id)
																	.clickable()
																	.on
																	(	'click',
																		function()
																		{
																			if(!$(this).hasClass('ui-state-disabled'))
																				page.applicationPage('activateModule', value.id);
																		}
																	),
																	//#endregion
																	//#region Module Name
																	$('<p class="name">')
																	.addClass(modulesLoading.includes(+value.id) || modulesLoaded.includes(+value.id) ? null : 'ui-state-disabled')
																	.addClass(modulesLoading.includes(+value.id) ? 'loading' : null)
																	.attr('title',		value.name)
																	.attr('moduleID', value.id)
																	.text(value.name)
																	.on
																	(	'click',
																		function()
																		{
																			if(!$(this).hasClass('ui-state-disabled'))
																				page.applicationPage('activateModule', value.id);
																		}
																	)
																	//#endregion
																],
																allowDel:	value.allowDel,
																allowSort:	value.allowSort,
																title:		`Delete the "${value.name}" module.`,
															};
														},
														//#endregion
														//#region beforeAdd
														beforeAdd:		function()
														{
															page.applicationPage
															(	'createModule',
																'New Module'
															)
															.done
															(	function(module)
																{
																	page.applicationPage('activateModule', module.ModuleId);
																}
															);
														},
														//#endregion
														//#region beforeDelete
														beforeDel:	function(row)
														{
															let p			= row.find('.name');
															let moduleID	= +p.attr('moduleID');

															Dialogs.confirm
															(
																{
																	title:		'Delete Module',
																	message:	$('<div>')
																				.append( $('<p>').css({ 'font-size': 'larger', 'font-weight': 'bold', 'color': '#cd0a0a', 'text-align': 'center'}).text('This operation can not be undone') )
																				.append( $('<p>').text('Are you sure you want to delete the module "' + p.text() + '"?') ),
																}
															)
															.done
															(	function()
																{
																	page.applicationPage('deleteModule', moduleID);
																}
															);
														},
														//#endregion
														//#region additional
														additional:		function()
														{
															let additional: JQuery	= null;
															if(pageState.isEditable)
															{
																additional = $('<div class="modulesAdditional" colspan="3">');
																//#region Paste
																additional.append
																(	$('<span class="ui-icon ui-icon-clipboard" tabindex="0">')
																	.attr('title', 'Paste')
																	.clickable()
																	.on
																	(	'click',
																		function()
																		{
																			page.applicationPage('pasteModules');
																		}
																	)
																);
																//#endregion Paste
																//#region Import Script
																additional.append
																(	$('<span class="ui-icon ui-icon-script" tabindex="0">')
																	.attr('title', 'Import Module from ScriptMaster')
																	.clickable()
																	.on
																	(	'click',
																		function()
																		{
																			//#region form
																			Dialogs.form
																			(
																				{
																					form:
																					{
																						rows:
																						[
																							{
																								label:			'Module Name',
																								columns:
																								[	UI.Field.text
																									(	String.empty,
																										{
																											name:			'moduleName',
																											required:		true,
																											placeholder:	'Module Name',
																											validator:		function(control)
																											{
																												let name	= control.val().toLowerCase();

																												if(page.applicationPage('checkModuleName', name))
																													return null;
																												else
																													return 'Module Name is in use';
																											}
																										}
																									)
																								]
																							},
																							{
																								label:			'Script',
																								columns:
																								[
																									UI.Field.textarea
																									(	String.empty,
																										{
																											name:			'script',
																											required:		true,
																											placeholder:	'Paste Script Here'
																										}
																									)
																								]
																							}
																						]
																					},
																					className:	'importScript',
																					title:		'Import Module from ScriptMaster'
																				}
																			)
																			//#endregion
																			//#region done
																			.done
																			(	function(form)
																				{
																					let moduleName	= form.find('[name=moduleName]').val();
																					let script		= form.find('[name=script]').val();

																					Modules.Service.importScript(moduleName, script, pageState.application)
																					//#region done
																					.done
																					(	function(result)
																						{
																							if(result.OK)
																							{
																								let message	= $('<div>');

																								if(result.Warnings && result.Warnings.length)
																								{
																									let ul	= $('<ul>');

																									$.each(result.Warnings, function(i, warning) { ul.append( $('<li>').text(warning) ); });
																									message.append( $('<p>').text('The following issues were found:') ).append(ul);
																								}
																								else
																									message.append( $('<p>').text('Imported without issues.') );

																								Dialogs.message
																								(	'Import Successful',
																									message
																								);

																								page.applicationPage('importModule', result);
																							}
																							else
																							{
																								Dialogs.message
																								(	'Error encountered in script import',
																									$('<div>')
																									.append( $('<p>').text(result.Error) )
																									.append( $('<pre>').text(result.Line) )
																									.append( $('<pre>').text(' '.repeat(result.Position) + '^' ) ),
																									{ width: 450 }
																								);
																							}
																						}
																					);
																					//#endregion
																				}
																			);
																			//#endregion
																		}
																	)
																);
																//#endregion
															}

															return additional;
														},
														//#endregion
														allowAdd:		isEditable,
														sorted:			function()
														{
															let order	= 0;

															$(this).find('.name').each
															(	function()
																{
																	let moduleID	= +$(this).attr('moduleID');
																	_.each
																	(	application.Modules,
																		function(mr)
																		{
																			if(mr.Reference === moduleID)
																				mr.Order	= ++order;
																		}
																	);
																}
															);
															pageState.page.applicationPage('option', 'dirty', true);
														}
													}
												)
											]
										}
									]
								};
								//#endregion
								panel.empty().append(UI.Form.create(moduleForm));
							}
							else
								panel.empty();
						}
					)
					//#endregion
					//#region on MODULE:loading
					.on
					(	'MODULE:loading',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(!modulesLoading.includes(moduleID))
								modulesLoading.push(moduleID);

							if(modulesLoaded.includes(moduleID))
							{
								modulesLoaded.removeValue(moduleID);
								element.find(`.copy[moduleID=${moduleID}]`).addClass('ui-state-disabled');

								var application	= pageState.application;
								if(application instanceof Applications.FlowApplication)
									element.find(`.copy[moduleID=${application.Flow.Reference}]`)
							}

							element.find('.name[moduleID=' + moduleID + ']').addClass('loading').removeClass('ui-state-disabled');
							element.find('.edit[moduleID=' + moduleID + ']').removeClass('ui-state-disabled');
						}
					)
					//#endregion
					//#region on MODULE:loaded
					.on
					(	'MODULE:loaded',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(modulesLoading.includes(moduleID))
								modulesLoading.removeValue(moduleID);

							if(!modulesLoaded.includes(moduleID))
							{
								modulesLoaded.push(moduleID);
								element.find('.edit[moduleID=' + moduleID + ']').removeClass('ui-state-disabled');
								element.find('.name[moduleId=' + moduleID + ']').removeClass('loading');
								element.find('.copy[moduleID=' + moduleID + ']').removeClass('ui-state-disabled');

								var application	= pageState.application;
								if(application instanceof Applications.FlowApplication)
									element.find('.copy[moduleID=' + application.Flow.Reference + ']').toggleClass('ui-state-disabled', modulesLoading.length !== 0);
							}
						}
					)
					//#endregion
					//#region on PAGE:testing
					.on
					(	'PAGE:testing',
						function()
						{
							panel.find('.passed, .failed').removeClass('passed failed');
						}
					)
					//#endregion
					//#region on MODULE:tested
					.on
					(	'MODULE:tested',
						function(moduleID: number, passed: boolean)
						{
							panel.find(`.name[moduleID=${moduleID}]`).toggleClass('passed', passed === true).toggleClass('failed', passed === false);
						}
					)
					//#endregion
					//#region on PAGE:closed
					.on
					(	'PAGE:closed',
						function()
						{
							panel.remove();
							pageState.destroy();
						}
					);
					//#endregion
				}
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	modulesSheet(options?: Widget.ModulesSheet.Options, element?: JQuery): Widget.ModulesSheet.Widget;
}

interface JQuery
{
	modulesSheet(...args: any[]):		any;
}

