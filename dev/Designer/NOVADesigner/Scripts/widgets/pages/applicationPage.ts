namespace Widget.ApplicationPage
{
	//#region Options
	export interface Options	extends Widget.Page.Options
	{
		editingBalloons?:		boolean;
		delayEditingBalloons?:	boolean;
		initialModule?:			number;
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Page.Widget
	{
		options:																																Options;

		closed:																																	boolean;
		modulesToSave:																															NumberDictionary<Modules.Module>;
		modulesToDelete:																														Array<number>;
		panes:																																	NumberDictionary<JQuery>;
		loading:																																NumberDictionary<JQueryPromise<void>>;
		moduleDefinitions:																														NumberDictionary<StringDictionary<Applications.ModuleDefinitionOperation>>;
		moduleLabels:																															NumberDictionary<StringDictionary<Applications.ModuleLabelOperation>>;
		definitions:																															StringDictionary<Definitions.Definition>;
		labels:																																	StringDictionary<string>;
		autoCheckedOut:																															boolean;
		pausersActive:																															boolean;
		eventNamespace:																															string;
		testSessionVersions:																													number[];
		versionNumber:																															number;

		_loadModule(moduleID: number, options?: Widget.ModulePane.Options):																		JQueryPromise<Modules.Module>;
		_missingModule(moduleID: number):																										Modules.Module;
		_createModulePane(module: Modules.Module, paneOptions?: Widget.ModulePane.Options):														JQuery;
		_populateModulePane(module: Modules.Module, dirty?: boolean):																			JQuery;
		_loadAllModules(openInitial: boolean):																									JQueryPromise<void>;
		_saveAndCheckIn(releaseStateId: number, description: string):																			JQueryPromise<void>;
		_discardAndCheckIn(releaseStateId: number, description: string):																		JQueryPromise<void>;
		_saveAndKeepCheckedOut():																												JQueryPromise<void>;
		_undoAllSavesAndCheckIn():																												void;
		_forcedCheckInNotice():																													void;
		_doneEditing(closing: boolean):																											JQueryPromise<string>;
		_replaceCurrentVersion():																												void;
		_menu(control: JQuery):																													void;
		_cleanup():																																void;
		_toggleTestSession():																													void;
		_componentTested(addVersion: boolean):																									void;
		_moduleTested(moduleID: number, passed: boolean):																						void;
		_editProperties():																														void;
		_reportsMenu(event: JQueryEventObject):																									void;
		_validateInSalesforce(actionLabel : string):																										JQueryPromise<void>;

		saveModule(module: Modules.Module):																										JQueryPromise<void>;
		saveProperties(properties: Applications.Application):																					void;
		createModule(moduleName: string):																										JQueryPromise<Modules.Module>;
		openModule(moduleID: number, paneOptions?: Widget.ModulePane.Options):																	JQueryPromise<JQuery>;
		activateModule(moduleID: number, activateOptions?: Widget.ModulePane.Options):															JQueryPromise<JQuery>;
		importModule(result: Modules.Service.ModuleResults):																					void;
		deleteModule(moduleID: number):																											void;
		copyModule(moduleID: number):																											void;
		pasteModules(activateModule?: boolean, clipboard?: InternalClipboard.Clipboard, message?: string):										JQueryPromise<Array<Modules.Module>>;
		getModule(moduleID: number):																											Modules.Module;
		getModules():																															NumberDictionary<JQuery>;
		refresh(loadInitial?: boolean):																											JQueryPromise<void>;
		updateDefinition(definition: Definitions.Definition, moduleID?: number):																void;
		removeDefinition:
		{
			(definition: Definitions.Definition, moduleID?: number):																			void;
			(definition: string, moduleID?: number):																							void;
		}
		invalidateDefinition(definition: Definitions.Definition, newName: string):																void;
		renameDefinition(originalName: string, newName: string):																				void;
		updateLabel(label: string, id: string, moduleID?: number):																				void;
		removeLabel(label: string, moduleID?: number):																							void;
		checkLabel(label: string, id: string):																									boolean;
		discardModuleChanges(module: Modules.Module):																							void;
		copy():																																	Applications.CompleteApplication;
		toggleEditing():																														void;
		startEditing(autoCheckOut: boolean):																									JQueryPromise<void>;
		closePane(pane: JQuery):																												void;
		search(options?: any):																													void;
		checkModuleName(name: string, id?: number):																								boolean;
		checkOut(userName: string):																												void;
		checkIn():																																void;
		previewStart():																															void;
		previewFrom():																															void;
		previewOne():																															void;
		previewStop():																															void;
		autoSave():																																any;
		applySnapShot(snapShot: Applications.SnapShot):																							void;
		setValue(value: Applications.Application):																								void;
		val():																																	any;
		configureForVersion(appVersion: Versioning.AppVersion):																					void;
		getPageState():																															PageStateProxy;
		generateAppPackage():																													void;
		publish():																																void;
		componentRecordingList(component: ModuleComponents.ModuleComponent, moduleID: number, moduleName: string, voiceTalentName: string):		void;
		allPanes():																																JQuery;
		showErrorsPreventingDistribution(commandName: string): JQueryPromise<string[]>;

	}
	//#endregion

	$.widget
	(	'eliza.applicationPage',
		$.eliza.page,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				icon:					'application',
				// when true, the startEditing and doneEditing functions show balloons.
				editingBalloons:		true,
				// when true, if editingBalloons are off during initial opening of the app,
				// they will be enabled check in prompts are shown, so check in shows them.
				delayEditingBalloons:	false
			},
			_setOption:		function(key, value)
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				widget._super(key, value);

				//#region dirty
				if(key === 'dirty')
				{
					if (value === true)
						widget.pageState.changed();
					else
						widget._updateToolbar();
				}
				//#endregion
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				widget._super();

				widget.closed				= false;
				widget.modulesToSave		= {};		//key: moduleID; value: module object.
				widget.modulesToDelete		= [];		//moduleIDs that will be deleted on a save
				widget.panes				= {};		//key: moduleID; value: pane
				widget.loading				= {};		//key: moduleID; value: promise to load the module
				widget.moduleDefinitions	= {};		//key: moduleID; value: module specific definition changes
				widget.moduleLabels			= {};		//key: moduleID; value: module specific label changes
				widget.definitions			= {};		//The "base" set of definition, that are not created in modules
				widget.labels				= {};		//The "base" set of labels, that are not created in modules
				widget.autoCheckedOut		= false;	// If the app was opened in checked out state
														// and the user clicks to close without making any changes,
														// this is used to ensure it remains checked out.
				widget.pausersActive		= false;

				widget.pageState
				.on('PAGE:editable PAGE:readonly PAGE:loaded',	() => widget._updateToolbar(null))
				.on('MODULECOMPONENT:tested',					() => widget._componentTested(true))
				.on('MODULE:tested',							(moduleID: number, passed: boolean)	=> widget._moduleTested(moduleID, passed))
				.on('PAGE:preLanguageLock',						() => widget._installProtection())
				.on('PAGE:postLanguageLock',					() => widget._removeProtection())
				;

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('applicationPage');

				element.children('.menu').append
				//#region Properties
				(	$('<button name="properties">')
					.button( { icons: { primary: 'eliza-icon-properties' }, label: 'Properties' } )
					.on('click',	(event) => widget._editProperties())
				)
				//#endregion
				//#region Reports
				.append
				(	$('<button name="reports">')
					.button( { icons: { primary: 'eliza-icon-output' }, label: 'Reports', disabled: true } )
					.on('click',	(event) => widget._reportsMenu(event))
				)
				//#endregion
				//#region Search
				.append
				(	$('<button name="search">')
					.button( { icons: { primary: 'eliza-icon-search' }, label: 'Search', disabled: true } )
					.on
					(	'click',
						function()
						{
							widget.search();
						}
					)
				)
				//#endregion
				//#region versions
				.append
				(	$('<button name="versions">')
					.button( { icons: { primary: 'eliza-icon-versions' }, label: 'Versions' } )
					.on
					(	'click',
						function()
						{
							$('.versionsDisplay').display('maximize');
						}
					)
				)
				//#endregion
				//#region showCurrentVersion
				.append
				(	$('<button name="showCurrentVersion" class="wide">').hide()
					.button( { icons: { primary: 'eliza-icon-return-home' }, label: 'Show Current Version' } )
					.on
					(	'click',
						function()
						{
							widget.close()
							.done(function()
							{
								Applications.Editor.open(widget.pageState.applicationId, null, null, null, widget.pageState.application.uri.substring(0, widget.pageState.application.uri.indexOf('&Version=')))
									.done(function(pageElement: JQuery)
									{
										Delay(function()
										{
											pageElement.find('[name=versions]').click();
										});
									});
							});
						}
					)
				)
				//#endregion
				//#region versions
				.append
				(	$('<button name="replaceCurrentVersion" class="wide">').hide().css('width', '210px')
					.button( { icons: { primary: 'eliza-icon-versions' }, label: 'Restore over Current Version' } )
					.on
					(	'click',
						function()
						{
							widget._replaceCurrentVersion();
						}
					)
				);
				//#endregion
			},
			//#endregion
			//#region override(page) _userMenu
			_userMenu:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					{
						icon:		'eliza-icon-application',
						text:		'Clean-up',
						enabled:	widget.canSave() && widget.pageState.isEditable,
						onClick:	() => widget._cleanup(),
					} as Widget.PopupMenu.Menu,
					{
						icon: 'eliza-icon-application',
						text: 'Generate link to application',
						enabled: true,
						onClick:
						function ()
						{
							var uri = widget.pageState.application.uri;
							$('<form><textarea  rows="3" cols="75">' + uri + '</textarea><br></form>').dialog({
								width: "650px",
								modal: true,
								buttons: {
									'Close': function ()
									{
										$(this).dialog('close');
									},
								}
							});
						},
					} as Widget.PopupMenu.Menu ,
					{
						icon: 'eliza-icon-application',
						text: 'Generate link to module',
						enabled: true,
						onClick:
						function ()
						{
							var uri = widget.pageState.application.uri;
							let selectedModule = $('.ui-tabs-active');
							let moduleName = selectedModule[0].outerText;
							moduleName = encodeURI(moduleName);
							if (moduleName.endsWith('%0A'))
								moduleName = moduleName.substring(0, moduleName.length - 3);

							if (selectedModule.length > 0)
								uri += '&Module=' + moduleName;
							$('<form><textarea  rows="3" cols="75">' + uri + '</textarea><br></form>').dialog({
								width: "650px",
								modal: true,
								buttons: {'Close': function () { $(this).dialog('close'); },
								}
							});
						}
						,
					} as Widget.PopupMenu.Menu
				];
			},
			//#endregion
			//#region override(page) _beforeClose
			/*	@description		Check to see if we are done editing
			 *	@returns {promise}	done: no issues
			 *						fail: user cancels, there is a validation error.
			 */
			_beforeClose:				function()
			{
				let widget	= <Widget>this;

				return	$.Deferred<void>(function(defer)
				{
					if(widget.pageState.isEditable)
					{
						widget._doneEditing(true)
						.done(() => defer.resolve())
						.fail(defer.reject)
						;
					}
					else
						defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(page) _beforeSave
			// ASYNC returns a promise.
			// Resolve when: can continue, even if there is nothing to _saveAs.
			// Reject when: cannot continue
			_beforeSave: function()
			{
				let widget = <Widget>this;
				return $.Deferred<void>(function(defer)
				{
					let whenCheckStateComplete = Versioning.getCheckOutState(widget.pageState.applicationId);
					whenCheckStateComplete.done(function(state)
					{
						switch (state)
						{
							case 2:
							case 3:
							{
								defer.resolve();
								break;
							}

							case 0:
							case 1:
							{
								widget.pageState.editable(false);
								defer.reject();	// done before the message appears

								widget._forcedCheckInNotice();

								break;
							}

							case 100:
							{
								defer.reject();
								if(!$('.dialoglogin').length)
									Access.keepAlive(true);	// force the login box to appear
								break;
							}
						}
					});
					whenCheckStateComplete.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region override(page) _save
			/*
			 *	@description		Save the application and all modules to the server
			 */
			_save: function()
			{
				let widget		= <Widget>this;
				let application = widget.pageState.application;

				return $.Deferred<void>(function(defer)
				{
					$.whenAll
					//#region _saveAs all the panes
					(	_.map
						(	widget.beingEdited,
							function(pane)
							{
								return pane.pane('option', 'dirty') ? pane.pane('save') : null;
							}
						)
					)
					//#endregion
					//#region done
					.done
					(	function()
						{
							$.whenAll
							//#region delete all modules in the modulesToDelete list
							(	_.map
								(	widget.modulesToDelete,
									function(moduleID: number)
									{
										Modules.Service.remove(moduleID)
										.done
										(	function()
											{
												for(let i = 0; i < (application as Applications.SpeechApplication).Modules.length; ++i)
												{
													if((application as Applications.SpeechApplication).Modules[i].Reference === moduleID)
													{
														delete (application as Applications.SpeechApplication).Modules[i];
														break;
													}
												}

												delete widget.moduleDefinitions[moduleID];
												delete widget.moduleLabels[moduleID];
											}
										);
									}
								)
							)
							//#endregion
							//#region done
							.done
							(	function()
								{
									let modules				= new Array<Modules.Module>();
									widget.modulesToDelete	= [];

									$.extend(application.Definitions.clear(), widget.definitions);				//Reset the definitions to the "base" set
									$.extend(application.Labels.clear(), widget.labels);						//Same for labels

									//#region process each module that we will be saving
									_.each
									(	widget.modulesToSave,
										function(module, moduleID)
										{
											//#region Add the module specific definitions into the application
											_.each
											(	widget.moduleDefinitions[moduleID],
												function(change, key)
												{
													if(change.operation === 'update')
														application.Definitions[key]	= change.to;
													else
														delete application.Definitions[key];
												}
											);
											//#endregion
											//#region Add the module specific labels into the application
											_.each
											(	widget.moduleLabels[moduleID],
												function(change, label)
												{
													if(change.operation === 'update')
														application.Labels[label]		= change.to;
													else
														delete application.Labels[label];
												}
											);
											//#endregion

											modules.push(module);
										}
									);
									//#endregion
									let uri = application.uri;
									Applications.Service.save(application, modules)
									//#region done
									.done
									(	function(newApplication)
										{
											$.extend(application.clear(), newApplication);		//We don't want to create a new object, so assign to the same one
											widget.definitions	= $.extend({}, application.Definitions);
											widget.labels		= $.extend({}, application.Labels);
											application.uri = uri;
											//#region remove the data for modules that we just saved
											_.each
											(	widget.modulesToSave,
												function(module, moduleID)
												{
													delete widget.moduleDefinitions[moduleID];
													delete widget.moduleLabels[moduleID];
												}
											);
											widget.modulesToSave	= {};
											//#endregion
											//#region process any modules that were not saved (similar to the above code to process modules that were being saved)
											_.each
											(	widget.moduleDefinitions,
												function(md)
												{
													_.each
													(	md,
														function(change, key)
														{
															if(change.operation === 'update')
																application.Definitions[key]	= change.to;
															else
																delete application.Definitions[key];
														}
													);
												}
											);

											_.each
											(	widget.moduleLabels,
												function(ml)
												{
													_.each
													(	ml,
														function(change, label)
														{
															if(change.operation === 'update')
																application.Labels[label]		= change.to;
															else
																delete application.Labels[label];
														}
													);
												}
											);
											//#endregion

											widget.pageState.saved();
											widget._setOption('dirty', false);
											$('.explorerSheet').explorerSheet
											(	'renameApplication',
												application.ProgramId,
												application.ApplicationId,
												application.Name
											);
											widget.pageState.fire('PAGE:saved');
											AutoSave.save();
											defer.resolve();
										}
									)
									//#endregion
									.fail(defer.reject);
								}
							)
							//#endregion
							.fail(defer.reject);
						}
					)
					//#endregion
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region override(page) _close
			_close:			function()
			{
				let widget		= <Widget>this;
				widget.closed	= true;

				return $.Deferred<void>(function(defer)
				{
					$.whenAll
					(	_.map
						(	widget.panes,
							function(pane: JQuery, moduleID)
							{
								return pane.pane('option', 'callback', null).pane('close')
								.always
								(	function()
									{
										delete widget.panes[moduleID];
										delete widget.beingEdited[moduleID];
									}
								);
							}
						)
					)
					.done
					(	function()
						{
							SheetManager.execute
							(
								{
									restore:	[ '.explorerSheet' ],
									invisible:	[ '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ]
								}
							);
							$('.searchDisplay').searchDisplay('close');

							widget._super()
							.done
							(	function()
								{
									let appVersionId = widget.pageState.appVersion ? widget.pageState.appVersion.ID : null;
									Applications.Editor.close(widget.pageState.applicationId, appVersionId);
									AutoSave.save();	// ensures AutoSave does not prompt to recover as the page reopens.
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region override(page) _createToolbar
			// Creates the array of toolbar buttons to draw on every pane
			_createToolbar:	function()
			{
				let widget	= <Widget>this;

		return	[
					new Tools.OnOffSwitch
					(
						{
							label:		'Checked',
							onClick:	function(value)
							{
								UI.whenActive
								(	function(success)
									{
										if(success)
											widget.toggleEditing();
										else
											widget._updateToolbar();
									}
								);
							},
							onOffClass:	'inout',
							visible:	() => !widget.pageState.isAppVersion,
							enabled:	() => !widget.pageState.isTesting,
							value:		() => widget.pageState.isEditable
						}
					),
					new Tools.OnOffSwitch
					(
						{
							label:		'Preview',
							onClick:	function(value)
							{
								widget.pageState.mode	= value ? 'preview' : 'normal';
								if (value)
									$('.previewSheet').sheet('restore');

							},
							enabled:	() => !widget.pageState.isLoading,
							value:		() => widget.pageState.mode === 'preview',
							visible:	() => !(widget.pageState.application instanceof Applications.EmailApplication)
						}
					),
					new Tools.OnOffSwitch
					(
						{
							label:		'Testing',
							enabled:	() => !widget.pageState.isEditable && !widget.pageState.isLoading,
							onClick:	function()
							{
								widget._toggleTestSession();
							},
							visible:	() => !(widget.pageState.application instanceof Applications.EmailApplication),
							value:		() => widget.pageState.isTesting
						}
					),
					new Tools.Button
					(
						{
							icon:		'eliza-icon-save-all',
							label:		'Save All',
							onClick:	function()
							{
								UI.whenActive((success) => { if(success) widget.save(); });
							},
							enabled:	() => widget.canSave(),
							visible:	() => widget.pageState.isEditable
						}
					),
				] as Array<Tools.Item>;
			},
			//#endregion
			//#region override(page) _onPaneActivated
			_onPaneActivated:				function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.pageState.isTesting)
				{
					let app	= widget.pageState.application;

					if(app instanceof Applications.FlowApplication)
					{
						let	flow		= widget.panes[app.Flow.Reference];

						if(flow)
						{
							let moduleID	= +_.findKey(widget.panes, (pane: JQuery) => pane.prop('id') === $(event.target).prop('id'));

							flow.find('.selected').removeClass('selected');
							flow.find('.moduleComponent[type=goto]').each
							(	function()
								{
									if(($(this).goto('getValue') as ModuleComponents.GoTo).Target.Reference === moduleID)
										$(this).addClass('selected');
								}
							);
							flow.find('.selected').first().scrollintoview();
						}
					}
				}
				let showSearch = true;
				let emailModuleActive = false;
				if (widget.pageState.application instanceof Applications.EmailApplication)
				{
					showSearch = element.find('.modulePane.active[type=flowModule]').length > 0;
				}
				element.find('.eliza-widget-menu>[name=search]').toggle(showSearch);

				widget._super(event, ui);
			},
			//#endregion
			//#region override(page) _onPaneDeactivated
			_onPaneDeactivated:				function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!widget.closing)
				{
					if(widget.pageState.isTesting)
					{
						let app	= widget.pageState.application;

						if(app instanceof Applications.FlowApplication)
						{
							let	flow		= widget.panes[app.Flow.Reference];

							if(flow)
								flow.find('.selected').removeClass('selected');
						}
					}
				}

				widget._super(event, ui);
			},
			//#endregion
			//#region _loadModule
			_loadModule:		function(moduleID)
			{
				let widget		= <Widget>this;

				return $.Deferred<Modules.Module>(function(defer)
				{
					if(moduleID in widget.panes)
						defer.resolve(widget.panes[moduleID].modulePane('getValue'));
					else
					{
						Modules.Service.load(moduleID)
						.done
						(	function(module)
							{
								if(_.isNil(module))
									module = widget._missingModule(moduleID);

								defer.resolve(module);
							}
						)
						.fail(defer.reject);
					}
				}).promise();
			},
			//#endregion
			//#region _missingModule
			_missingModule:			function(moduleID)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;
				let reference	= null;

				if(application instanceof Applications.FlowApplication		&& application.Flow.Reference		=== moduleID)
					reference	= application.Flow;
				else
				if(application instanceof Applications.SpeechApplication	&& application.Inbound.Reference	=== moduleID)
					reference	= application.Inbound;
				else
				if(application instanceof Applications.SpeechApplication	&& application.Outbound.Reference	=== moduleID)
					reference	= application.Outbound;
				else
				if(application instanceof Applications.SpeechApplication)
					reference	= _.find(application.Modules, function(r: any) { return r.Reference === moduleID; } );
				else
				if(application instanceof Applications.SmsApplication)
					reference	= _.find(application.Modules, function(r: any) { return r.Reference === moduleID; } );
				else
				if(application instanceof Applications.EmailApplication)
					reference	= _.find(application.Modules, function(r: any) { return r.Reference === moduleID; } );

				if(_.isNil(reference))
					throw new Error(`Module ${moduleID} does not exist on the server, but isn't in the application.`);

				Dialogs.message('Module missing', `The module "${reference.Name}" does not exist on the server.  An empty module has been substituted.`);

				return widget.modulesToSave[moduleID] = reference.createModule(application.ApplicationId);
			},
			//#endregion
			//#region _createModulePane
			_createModulePane:		function(module, paneOptions?)
			{
				let widget	= <Widget>this;

				widget.panes[module.ModuleId] = $('<article>').modulePane( $.extend(paneOptions || {}, { pageState: widget.pageState.proxy }) ).hide();

				return widget._populateModulePane(module, paneOptions && paneOptions.dirty);
			},
			//#endregion
			//#region _populateModulePane
			_populateModulePane:	function(module, dirty = false)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let pane	= widget.panes[module.ModuleId];

				if(!widget.pageState.isLoading)
				{
					element.find('.menu').find('[name=reports], [name=search]').button('option', 'disabled', true);
					widget.pageState.loading(true);
				}

				widget.pageState.fire('MODULE:loading', pane.attr('key', module.ModuleId));
				pane.pane('option', 'priority', pane.hasClass('open') ? 0 : 1);
				widget.loading[module.ModuleId]	= pane.modulePane('setValue', module)
				.done
				(	function()
					{
						//The setValue function will always set dirty to false
						if(dirty)
							pane.modulePane('option', 'dirty', true);

						if(!pane.closest('.page').is(element))
							element.find('.tabs').append(pane);
						widget._updateToolbar(null);

						delete widget.loading[module.ModuleId];
						widget.pageState.fire('MODULE:loaded', pane);

						if(_.isEmpty(widget.loading))
						{
							element.find('.menu').find('[name=reports], [name=search]').button('option', 'disabled', false);
							widget.pageState.loading(false);
							AutoSave.save();
						}
					}
				);

				return pane;
			},
			//#endregion
			//#region _loadAllModules
			/*
			 *	@description		Load all the modules for this application
			 *	@param {boolean}	openInitial	open the initial module
			 *	@return {promise}	done: All modules panes have been added and the module build has been queued
			 *						fail: Error
			 */
			_loadAllModules:	function(openInitial)
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				let application		= widget.pageState.application;

				return $.Deferred<void>(function(defer)
				{
					let initialModule	= openInitial
										?	( _.isNil(options.initialModule)
											? (application instanceof Applications.FlowApplication && application.Flow.Reference)
											: options.initialModule
											)
										:	null;
					let moduleIDs		= new Array<number>();

					if(application instanceof Applications.FlowApplication)
						moduleIDs.push(application.Flow.Reference);

					if(application instanceof Applications.SpeechApplication)
					{
						moduleIDs.push(application.Inbound.Reference);
						moduleIDs.push(application.Outbound.Reference);
						_.each
						(	application.Modules,
							function(module)
							{
								moduleIDs.push(module.Reference);
							}
						);
					}
					else
					if(application instanceof Applications.SmsApplication)
					{
						_.each
						(	application.Modules,
							function(module)
							{
								moduleIDs.push(module.Reference);
							}
						);
					}
					else
					if(application instanceof Applications.EmailApplication)
					{
						_.each
						(	application.Modules,
							function(module)
							{
								moduleIDs.push(module.Reference);
							}
						);
					}

					Modules.Service.loadMultiple(moduleIDs)
					.done
					(	function(modules)
						{
							if(!widget.closed)
							{
								_.each
								(	modules,
									function(module)
									{
										if(module.ModuleId in widget.panes)
											widget._populateModulePane(module);
										else
											widget._createModulePane(module);

										if(initialModule === module.ModuleId)
											widget.activateModule(module.ModuleId);
									}
								);

								defer.resolve();
							}
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region _saveAndCheckIn
			// Checks in, saving any changes.
			// If releaseStateId is not 0 or null, a new version will be created
			// for that release state.
			// ASYNC returns promise
			// Resolve when: check in succeeded
			// Reject when: check in failed
			_saveAndCheckIn:		function(releaseStateId, description)
			{
				let widget	= <Widget>this;

				if(_.isNil(releaseStateId))
					releaseStateId = 0;

				return $.Deferred<void>(function(whenCompleted)
				{
					if(widget.pageState.isDirty)
					{
						widget.save()
						.done
						(	function()
							{
								Versioning.checkIn(widget.pageState.proxy(), releaseStateId, description)
								.done(whenCompleted.resolve)
								.fail(whenCompleted.reject);
							}
						)
						.fail(whenCompleted.reject);
					}
					else
					{
						Versioning.checkIn(widget.pageState.proxy(), releaseStateId, description)
						.done(whenCompleted.resolve)
						.fail(whenCompleted.reject);
					}
				}).promise();
			},
			//#endregion
			//#region _discardAndCheckIn
			// Abandons any changes by reloading the currently saved value.
			// Then checks in and creates a new version if releaseStateId
			// is not 0 or null, but only if there was a _saveAs after check in.
			// ASYNC returns promise
			// Resolve when: check in succeeded
			// Reject when: check in failed
			_discardAndCheckIn:		function(releaseStateId, description)
			{
				let widget		= <Widget>this;

				if(_.isNil(releaseStateId))
					releaseStateId = 0;

				if (widget.pageState.sinceCheckout < 2)	//  no saves were attempted. So no need to create a new version
					releaseStateId = 0;

				return $.Deferred<void>(function(whenCompleted)
				{
					if(widget.pageState.isDirty)
					{
						widget._discardChanges();
						widget.refresh()
						.done
						(	function()
							{
								Versioning.checkIn(widget.pageState.proxy(), releaseStateId, description)
								.done(whenCompleted.resolve)
								.fail(whenCompleted.reject);
							}
						)
						.fail(whenCompleted.reject);
					}
					else
					{
						Versioning.checkIn(widget.pageState.proxy(), releaseStateId, description)
						.done(whenCompleted.resolve)
						.fail(whenCompleted.reject);
					}
				}).promise();
			},
			//#endregion
			//#region _saveAndKeepCheckedOut
			// Saves any changes. Keeps it checked out.
			// ASYNC returns promise
			// Resolve when: _saveAs succeeded
			// Reject when: _saveAs failed
			_saveAndKeepCheckedOut:		function()
			{
				let widget	= <Widget>this;
				return widget.save();
			},
			//#endregion
			//#region _undoAllSavesAndCheckIn
			/*
				*	@description		Abandons all changes since check out.
				*						If any saves occurred, the last version overwrites them.
				*	@returns {promise}	done: check in suceeded
				*						fail: check in failed
				*/
			_undoAllSavesAndCheckIn:		function()
			{

			},
			//#endregion
			//#region _forcedCheckInNotice
			_forcedCheckInNotice: function()
			{
				let widget		= <Widget>this;
				let userInfo	= 'Another user';

				Versioning.getCheckOutDetails(widget.pageState.applicationId)
				.done(function(details: any)
				{
					if (details.UserName)
						userInfo = details.UserName;
				})
				.always(function()
				{
					Dialogs.message
					(	'Not checked out to you anymore',
						'Unfortunately, the application is no longer checked out to you. <span style="font-weight:bold;">' +
						userInfo + '</span> checked it out and accepted the option ' +
						'of overriding your check out.<p>You will not be able to save your work, ' +
						'and should note those changes so that you can reapply them later.</p>' +
						'<p>To help you, your changes have been left intact.</p>');
				});
			},
			//#endregion
			//#region _doneEditing
			// Editing will be finished only after verifications
			_doneEditing:		function(closing)
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				return $.Deferred<string>(function(defer)
				{
					let protection;

					widget.element.append
					(	protection = $('<div class="protection doneEditing">')
						.on('mousedown mouseup mouseover mousemove keydown keyup', function(event) { event.preventDefault(); event.stopPropagation(); })
					);
					defer.always(function()
					{
						if (protection)
							protection.remove();
					});

					let fixState = function(editable)
					{
						widget.pageState.editable(editable);
						widget._updateToolbar();
					};

					Versioning.getCheckOutState(widget.pageState.applicationId)
					.done
					(	function(state)
						{
							if(state === Versioning.CheckOutState.AlreadyCheckedOut || state === Versioning.CheckOutState.ChangedCheckedOut)
							{
								// If source is 'out', it means that it is staying checked out.
								defer
								.done
								(	function(source)
									{
										let msg;

										if (source === 'out')
											msg = '{0} remains checked out to you.';
										else
										{
											if (source === 'undo')
												msg = 'Check out undone because no changes were made.';
											else
												msg = 'You have checked in {0}.';
											widget.autoCheckedOut = false;
											widget.pageState.editable(false);
											widget.pageState.fire('PAGE:checkIn');
										}

										if (widget.options.delayEditingBalloons)
											widget._setOption('editingBalloons', true);

										if (widget.options.editingBalloons)
										{
											Bubble.show
											(
												{
													className:	'user',
													my:			'right top',
													at:			'left bottom',
													of:			$('.logoutButton'),
													contents:	$('<p>').text(msg.replace('{0}', widget.pageState.application.Name)),
													duration:	4000
												}
											);
										}
									}
								)
								.fail
								(	function(source)
									{
										if(source === 'cancel' || source === 'escape')
											fixState(true);
										else
										{
											Versioning.getCheckOutState(widget.pageState.applicationId)
											.done
											(	function(state2)
												{
													if(state2 === Versioning.CheckOutState.AlreadyCheckedOut || state2 === Versioning.CheckOutState.ChangedCheckedOut)	// still logged into this user
														fixState(true);
												}
											)
											.fail
											(	function()
												{
													fixState(false);
												}
											);
										}
									}
								);

								Versioning.getCheckOutDetails(widget.pageState.applicationId)
								.always(function()
									{
										Versioning.Service.getCurrentVersionNumber(widget.pageState.applicationId)
										.done
										(	function(version)
											{
												widget.versionNumber	= version;
											}
										);
									})
								.done(function(details: any)
								{
									if ((widget.pageState.sinceCheckout === 0) &&
										!details.ChangedSinceCheckout)
									{
									// No UI if there have been no changes.
									// Simply undo the check out.
										widget._discardAndCheckIn(null, '')
											.done(function()
											{
												defer.resolve('undo');
											})
											.fail(defer.reject);
										return;
									}

									let unsavedChanges	=
									_.map
									(	_.filter
										(	widget.beingEdited,
											function(pane: JQuery)
											{
												return pane.pane('option', 'dirty');
											}
										),
										function(pane: JQuery)
										{
											return pane.pane('friendlyName', 'middle');
										}
									);

									if(widget.options.dirty)
										unsavedChanges.push(widget.friendlyName('middle'));
									protection.hide();
									Dialogs.checkIn
									(	widget.pageState.proxy(),
										{
											closing:		closing === true,
											autoCheckedOut:	widget.autoCheckedOut,
											unsavedChanges:	unsavedChanges,
											hasErrors:		(element.find('[errorID][errorSeverity=error]').length > 0)					||
															($('.definitionsSheet').find('[errorID][errorSeverity=error]').length > 0),
											hasWarnings:	(element.find('[errorID]').length > 0)										||
															($('.definitionSheet').find('[errorID]').length > 0),
										}
									)
									.done
									(	function(action, releaseStateId, description)
										{
											protection.show();
											switch(action)
											{
												case 'saveAndCheckIn':
												{
													widget._saveAndCheckIn(releaseStateId, description)
													.done(() => defer.resolve())
													.fail(defer.reject);
													break;
												}

												case 'saveAndKeepCheckedOut':
												{
													widget._saveAndKeepCheckedOut()
													.done(() => defer.resolve('out'))
													.fail(defer.reject);
													break;
												}

												case 'discardAndCheckIn':
												{
													if(closing)
													{
														widget._discardChanges();
														Versioning.checkIn(widget.pageState.proxy(), releaseStateId, description)
														.done(() => defer.resolve())
														.fail(defer.reject);
													}
													else
													{
														widget._discardAndCheckIn(releaseStateId, description)
														.done(() => defer.resolve())
														.fail(defer.reject);
													}
													break;
												}

												//case 'undoAllSavesAndCheckIn':
												//{
												//	widget._undoAllSavesAndCheckIn()
												//	.done(() => defer.resolve())
												//	.fail(defer.reject);
												//	break;
												//}

												case 'discardAndKeepCheckedOut':
												{
													widget._discardChanges();
													if(!closing)
														widget.refresh();
													defer.resolve('out');
												}
											}
										}
									)
									.fail(defer.reject);
								})
								.fail(defer.reject);
							}
							else	// not logged into this user
							{
								if(widget.pageState.isDirty)
									widget._forcedCheckInNotice();
								fixState(false);
								widget._discardChanges();
								defer.reject();
							}
						}
					);
				}).promise();
			},
			//#endregion
			//#region _replaceCurrentVersion
			_replaceCurrentVersion:	function()
			{
				let widget = <Widget>this;
				let applicationId = widget.pageState.applicationId;
				let appName = widget.pageState.application.Name;

				let checkOutState = function(continueCallback)
				{
					Versioning.getCheckOutState(applicationId)
					.done(function(state)
					{
						if (state !== 0)	// eslint-disable-line no-negated-condition
						{
							Dialogs.message('Cannot continue',
								'The current version of ' + appName + ' is checked out. ' +
								'It cannot be replaced until it is checked in.');
						}
						else
							continueCallback();
					});
				};
				// Cannot be checked out
				checkOutState
				(	function()
					{
						// Dialog confirming with reason textbox
						Dialogs.replaceCurrentVersion(widget.pageState.proxy())
						.done
						(	function(reason)
							{
								// repeat the check out state test in case it was checked out while the dialog was open
								checkOutState
								(	function()
									{
										let approved = function()
										{
											Versioning.replaceCurrentVersion(widget.pageState.appVersion.ID, reason)
											.done
											(	function()
												{
													// close this version window
													// open the new current version
													widget.element.find('[name=showCurrentVersion]').click();
												}
											);
										};

										// Current version App window must be closed
										let page = Applications.getPage(applicationId, null);
										if(page)
										{
											page.applicationPage('instance').close()
											.done(approved);
										}
										else
											approved();
									}
								);
							}
						);
					}
				);
			},
			//#endregion
			//#region _cleanup()
			_cleanup:			function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let wait		= $('<div title="Scanning Application">')
				.append($('<img>').attr('src', '/Images/Icons/64/DFEFFC/application.png'))
				.dialog( { modal: true, dialogClass: 'applicationPage-cleanup-wait no-close' });

				Delay
				(	function()
					{
						let log			= new Array<[ string, string, string ]>();
						let application	= widget.pageState.application;
						// Get a list of all deletable definitions
						let definitions	= _.map(_.filter(application.Definitions, (definition) => definition.canDelete()), (d) => d.Name.toLowerCase());
						// Find out what definitions are used within the application
						let used		= _.uniq(_.flatten(_.map(_.values(widget.panes), (p) => (p.modulePane('getValue') as Modules.Module).scanDefinitions())));
						// definitions that are not on the used list are further filtered to remove Variables that have used alternations
						// Schedules that contain a definition in GMTSourceDefinition
						let unused		= _.filter
						(	_.difference(definitions, used),
							(key) => _.every
							(	_.values(application.Definitions),
								(d) => {
									if (d instanceof Definitions.Alternation)
										return _.isNil(d.VariableName) || d.VariableName.toLowerCase() !== key || !used.includes(d.Name.toLowerCase());
									if (d instanceof Definitions.Schedule)
										return _.isNil(d.GMTSourceDefinition) || d.GMTSourceDefinition.toLowerCase() !== key || !used.includes(d.Name.toLowerCase());
									return true;
								}
							)
						);
						// Remove any unused definitions that are contained within a DefinitionList, unless the DefList itself is unused
						definitions.forEach((name:string, index: number)=>
						{
							let def = application.Definitions[name];
							if ((def instanceof Definitions.DefinitionList) && !unused.includes(name))
							{
								for (let i = 0; i < def.Definitions.length; i++)
								{
									let childName = def.Definitions[i];
									if (!Object.isNullUndefinedOrEmpty(childName))
									{
										unused.removeValue(childName.toLowerCase());
									}
								}
							}
						});
						// And finally remove from the unused list any alternations that are based on unused variables
						unused			= _.sortBy
						(	_.filter
							(	unused, (key)	=> {
									let def = application.Definitions[key];
									if (def instanceof Definitions.Alternation)
										return !unused.includes(def.VariableName.toLowerCase());
									return true;
								}
							)
						);


						let IDs			= new Array<string>();
						_.each
						(	widget.panes,
							function(pane)
							{
								pane.find('.moduleComponent').each
								(	function()
									{
										let id	= $(this).prop('id');

										if(!id)
										{
											$(this).prop('id',	id = Guid.newGuid());
											log.push(['ID', $(this).attr('type'), 'created']);
										}

										if(IDs.includes(id))
										{
											$(this).prop('id',	id = Guid.newGuid());
											log.push(['ID', $(this).attr('type'), 'unduplicated']);
										}

										IDs.push(id);
									}
								)
							}
						);

						let questions	= _.map(_.filter(application.Definitions, (definition) => (definition instanceof Definitions.RetrievableDefinition) && definition.RetrieveFrom === 'Question'), (d) => d.Name);
						let	labels		= _.reduce(_.map(_.values(widget.panes), (pane) => (pane.modulePane('getValue') as Modules.Module).scanLabels()), _.assign);
						let appLabels	= $.extend({}, application.Labels) as StringDictionary<string>;
						let delLabels	= $.extend({}, application.Labels) as StringDictionary<string>;
						let addLabels	= {} as StringDictionary<string>;

						_.each
						(	labels,
							function(label, id)
							{
								let good		= true;

								if(label in appLabels)
								{
									if(appLabels[label] === id)
									{
										//The label exists, and is pointing to the same component
										delete delLabels[label];
									}
									else
									{
										//The label exists, and is pointing to a different component
										if(appLabels[label] in labels)
										{
											//The other component exists, so this must be a duplicate
											good = false;
										}
										else
										{
											//THe other component does not exist, so take over it's label
											delete delLabels[label];
											addLabels[label] = id;
										}
									}
								}
								else
								{
									//The label doesn't exist, so we should add one
									addLabels[label] = id;
								}

								if(good)
								{
									let component	= $(`#${id}`);
									if(component.attr('type') === 'question')
									{
										let question	= component.question('getValue') as ModuleComponents.Question;

										if(question.QuestionType === 'Normal')
										{
											let name		= Definitions.questionPrefix + question.QuestionLabel;
											let definition	= Definitions.fromQuestion(question, component.closest('.assembly').attr('lang'));
											let key			= name.toLowerCase();

											if(key in application.Definitions)
											{
												if(!_.isEqual(application.Definitions[key], definition))
												{
													log.push(['definition', definition.Name, 'updated']);
													widget.updateDefinition(definition);
												}
											}
											else
											{
												log.push(['definition', definition.Name, 'added']);
												widget.updateDefinition(definition);
											}
											questions.removeValue(name);
										}
									}
								}
							}
						);

						_.each(questions, (q)			=> { log.push(['definition', q, 'removed']);	widget.removeDefinition(q)		});
						_.each(delLabels, (id, label)	=> { log.push(['label', label, 'removed']);		widget.removeLabel(label)		});
						_.each(addLabels, (id, label)	=> { log.push(['label', label, 'added']);		widget.updateLabel(label, id)	});

						let	message	= $('<div class="scroll">');

						if(log.length)
						{
							message.append
							(	$('<details>')
								.append
								(	$('<summary>').text('Issues within this application were detected and automatically corrected.'),
									$('<table>')
									.append
									(	$('<tr class="ui-widget-header">')
										.append
										(	$('<th>').text('Element'),
											$('<th>').text('Name'),
											$('<th>').text('Action')
										),
										_.map
										(	log,
											function(l)
											{
												return $('<tr>')
												.append
												(	$('<td>').text(l[0].toCapitalCase()),
													$('<td>').text(l[1]),
													$('<td>').text(l[2])
												);
											}
										)
									)
								),
								$('<div>').text(String.nbsp)
							);
						}

						if(unused.length)
						{
							message.append
							(	$('<div>').text('There are unused definitions in this application, you may choose to delete them:'),
								$('<table>')
								.append
								(	$('<tr class="ui-widget-header">')
									.append
									(	$('<th>')
										.append
										(	$('<input type="checkbox" name="master">')
											.on
											(	'change',
												function()
												{
													$(this).closest('table').find('input').prop('checked', $(this).prop('checked'));
												}
											)
										),
										$('<th>').text('Definition'),
										$('<th>').text('Type'),
										$('<th>').text('Summary')
									),
									_.map
									(	unused,
										(key) =>	$('<tr>').append
													(	$('<td>').append($('<input type="checkbox" name="definition">').val(key)),
														$('<td>').text(application.Definitions[key].Name),
														$('<td>').text(application.Definitions[key].legend()),
														$('<td>').text(application.Definitions[key].summary())
													)
									)
								)
							);
						}

						if(log.length === 0 && !unused.length)
							message.append($('<p>').text('No issues detected in this application'));


						wait.dialog('close').remove();

						Dialogs.confirm
						(
							{
								className:	'applicationPage-cleanup',
								width:		640,
								height:		740,
								title:		'Application Cleanup',
								message:	message
							}
						)
						.done
						(	function(form)
							{
								form.find('[name=definition]:checked').each
								(	function()
									{
										let key			= $(this).val();
										let	definition	= application.Definitions[key];

										if(definition instanceof Definitions.Variable)
										{
											_.each
											(	application.Definitions,
												function(definition)
												{
													if(definition instanceof Definitions.Alternation && definition.VariableName.toLowerCase() === key)
													{
														widget.removeDefinition(definition);
													}
												}
											);
										}

										widget.removeDefinition(definition);
									}
								);
							}
						)
						;
					},
					250
				);
			},
			//#endregion
			//#region _toggleTestSession
			_toggleTestSession:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let set		= function(isTesting: boolean, name?: string)
				{
					widget.pageState.testing(isTesting, name);
					_.each(widget.panes, (pane) => pane.toggleClass('testing', isTesting).find('.filtered').removeClass('filtered'));
					element.toggleClass('testing', isTesting);
					widget._updateToolbar();
				}

				if(widget.pageState.isTesting)
				{
					let app	= widget.pageState.application;
					if(app instanceof Applications.FlowApplication)
					{
						let	flow	= widget.panes[app.Flow.Reference];
						let tab		= element.find(`.ui-tabs-nav li[aria-controls="${flow.prop('id')}"]`).show();

						element.find('.tabs .pane').hide();
						element.find('.tabs').append(flow);
						element.find('.ui-tabs').tabs('refresh');
						element.find('.ui-tabs').tabs('option', 'active', element.find('.ui-tabs-nav li').index(tab));
					}
					set(false);
				}
				else
				{
					TestSessions.open(widget.pageState.applicationId, widget.pageState.application.Name, widget.versionNumber)
					.done
					(	function(result)
						{
							let	flowID	= 0;
							let flow	: JQuery;
							let app		= widget.pageState.application;

							widget.testSessionVersions	= _.defaultTo(result.session.versions,	[] as number[]);

							set(true, result.name);

							_.each(widget.panes, (pane) => pane.find('.passed, .failed').addBack('.passed, .failed').removeClass('passed failed'));
							_.each
							(	result.session.passed,
								function(test, id)
								{
									$(`#${id}`).addClass(test ? 'passed' : 'failed');
								}
							);

							if(app instanceof Applications.FlowApplication)
							{
								flowID	= app.Flow.Reference;
								flow	= widget.panes[flowID];

								element.find(`.ui-tabs-nav li[aria-controls="${flow.prop('id')}"]`).hide();
								element.find('.split .splitPane').append(flow.show());
								if(element.find('.tabs .pane.active:visible').length === 0)
									element.find('.ui-tabs-nav li:visible').first().trigger('click');
								flow.find('.moduleComponent[type=goto]').removeClass('passed failed');
							}

							let process	= function(components: JQuery, isFlow: boolean)
							{
								let	selector	= '[type=note]';
								if(!isFlow)
									selector += ',[type=goto]';

								components.filter(selector).each(function() { $(this).removeClass('failed').addClass('passed') });

								components.filter('[type=conditionBlock], [type=moduleCase], [type=otherwise], [type=loopBlock]').each
								(	function()
									{
										process($(this).moduleComponent('components'), isFlow);
										$(this).triggerHandler('tested');
									}
								);
							};

							_.each
							(	widget.panes,
								function(pane, id)
								{
									pane.modulePane('assemblies').each
									(	function()
										{
											let components	= $(this).componentAssembly('components');

											process(components, +id === flowID);

											$(this).triggerHandler('tested');
										}
									);
									pane.triggerHandler('tested');
								}
							);

							widget._componentTested(false);
						}
					)
					.fail(() => set(false))
					;
				}
			},
			//#endregion
			//#region _componentTested
			_componentTested:				function(addVersion)
			{
				let widget	= <Widget>this;
				let ts		= { versions: widget.testSessionVersions, passed: {} } as TestSessions.TestSession;

				if(addVersion)
				{
					let ver		= _.defaultTo(widget.pageState.appVersion && widget.pageState.appVersion.VersionNumber, widget.versionNumber);

					if(ver != null && !ts.versions.includes(ver))
						ts.versions.push(ver);
				}

				_.each
				(	widget.panes,
					function(pane)
					{
						pane.find('.moduleComponent.passed, .moduleComponent.failed').each
						(	function()
							{
								ts.passed[$(this).prop('id')]	= $(this).hasClass('passed');
							}
						)
					}
				)

				TestSessions.Service.set(widget.pageState.applicationId, widget.pageState.testingSession, ts);
			},
			//#endregion
			//#region _moduleTested
			_moduleTested:				function(moduleID, passed)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let app		= widget.pageState.application;

				if(app instanceof Applications.FlowApplication)
				{
					widget.panes[app.Flow.Reference].find('.moduleComponent[type=goto]').each
					(	function()
						{
							let goto	= $(this).goto('getValue') as ModuleComponents.GoTo;

							if(goto && goto.Target && goto.Target.Reference === moduleID)
								$(this).toggleClass('passed', passed === true).toggleClass('failed', passed === false).trigger('tested');
						}
					);
				};
			},
			//#endregion
			//#region editProperties
			_editProperties:	function()
			{
				let widget	= <Widget>this;

				Dialogs.pane
				(
					{
						title:		'Properties',
						width:		830,
						pane:		$.eliza.applicationPropertiesPane( { pageState: widget.pageState.proxy } ).element,
					}
				);
			},
			//#endregion
			//#region _reportsMenu
			_reportsMenu:				function(event)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let application		= widget.pageState.application;
				let applicationId	= widget.pageState.applicationId;

				event.stopPropagation();

				let popup = $('<ul>').popupMenu( { anchor: element.find('[name=reports]'), my: 'left top', at: 'left bottom', theme: widget.options.theme } );

				//#region JSON
				if(application instanceof Applications.SmsApplication)
				{
					popup.popupMenu
					(	'addMenu',
						{	icon:		'eliza-icon-output',
							text:		'JSON',
							enabled:	true,
							onClick:	function()
							{
								widget.ensureSaved
								(
									{
										message:	'You must save before generating JSON output.',
									}
								)
								.done
								(	function()
									{
										Applications.Service.complete(applicationId)
										.done
										(	function(json)
											{
												let blob		= new Blob([JSON.stringify(json)], { type: 'application/json;charset=utf-8' });

												saveAs(blob, application.Name + '.json', true);
											}
										);
									}
								);
							}
						}
					);
				}
				//#endregion
				//#region Recording List
				if(application instanceof Applications.SpeechApplication)
				{
					popup.popupMenu
					(	'addMenu',
						{	icon:		'eliza-icon-output',
							text:		'Recording List',
							enabled:	true,
							onClick:	function()
							{
								widget.ensureSaved
								(
									{
										message:	'You must save before generating a recording list.',
									}
								)
								.done
								(	function()
									{
										Applications.Service.generateRecordingList(applicationId, false)
										.done
										(	function(report)
											{
												if(widget.beingEdited['recordingList'])
													widget.beingEdited['recordingList'].recordingListPane('option', 'report', report).pane('activate');
												else
													widget.openPane( $('<article>').recordingListPane( { pageState: widget.pageState.proxy, report: report } ), 'recordingList' );
											}
										);
									}
								);
							}
						}
					);
				}
				//#endregion
				//#region Linguisic Outputc
				if(application instanceof Applications.SpeechApplication)
				{
					popup.popupMenu
					(	'addMenu',
						{
							icon: 'eliza-icon-output',
							text: 'Linguistic Output',
							enabled: true,
							onClick: function()
							{
								let versionId = _.defaultTo(widget.pageState.appVersion && widget.pageState.appVersion.ID, 0);

								widget.ensureSaved
								(
									{
										message:	'You must save before generating a linguistic output document.',
									}
								)
								.done
								(	function()
									{
										Errors.clear(element);

										Applications.Service.validateApplication(applicationId, versionId, true, true)
										.done
										(	function(errors)
											{
												if(errors.length === 0)
													window.open('Services/LinguisticDocHandler.ashx?appId=' + applicationId + '&versionId=' +versionId);
												else
												{
													let errorStr = '';

													for(let i = 0; i < errors.length; i++)
													{
														errorStr += errors[i];
														errorStr += '\n';
													}

													if(errorStr.length > 0)
														Errors.set(element, errorStr, 'error');

													Dialogs.message('Linguistic output file creation error', 'Linguistic output file was not created because there were errors. See error window for details.');
												}
											}
										);
									}
								);
							}
						}
					);
				}
				//#endregion
				//#region Client Doc
				if ((application instanceof Applications.SpeechApplication) || (application instanceof Applications.EmailApplication) || (application instanceof Applications.SmsApplication))
				{
					popup.popupMenu
					(	'addMenu',
						{
							icon:		'eliza-icon-output',
							text:		'Client Doc',
							enabled:	true,
							onClick:	function()
							{
								let versionId	= _.defaultTo(widget.pageState.appVersion && widget.pageState.appVersion.ID, 0);

								widget.ensureSaved
								(
									{
										message:	'You must save before generating a Client Doc.',
									}
								)
								.done
								(	function()
									{
										window.open('Services/CustomerDocHandler.ashx?appId=' + applicationId + '&versionId=' + versionId);
									}
								);
							}
						}
					);
				}
				//#endregion
				//#region App Package
				if(application instanceof Applications.SpeechApplication)
				{
					popup.popupMenu
					(	'addMenu',
						{
							icon:		'eliza-icon-output',
							text:		'App Package',
							enabled:	true,
							onClick:	function()
							{
								widget.generateAppPackage();
							}
						}
					);
				}

				if ((application instanceof Applications.EmailApplication) || (application instanceof Applications.SmsApplication))
				{
					popup.popupMenu('addMenu',
						{
							icon: 'eliza-icon-output',
							text: 'Publish',
							enabled: true,
							onClick: function()
							{
								widget.publish();
							}
						}
					);
				}
				//#endregion
				popup.popupMenu
					('addMenu',
					{
						icon: 'eliza-icon-output',
						text: 'Data Requirements',
						enabled: true,
						onClick: function ()
						{
							widget.ensureSaved
							(
							{
								message: 'You must save before generating the data requirements file.',
							}
							)
							.done
							(function ()
							{
								let versionId = _.defaultTo(widget.pageState.appVersion && widget.pageState.appVersion.ID, 0);
								window.open('Services/DownloadDefinitionsHandler.ashx?appId=' + applicationId + '&versionId=' + versionId);
							}
							);
						}
					}
					);



				//#region Update Salesforce
				if(application instanceof Applications.SpeechApplication)
				{
					popup.popupMenu
					(	'addMenu',
						{
							icon:		'eliza-icon-output',
							text:		'Update Salesforce',	// NOTE: Not accurate name for the command today, but it will be in the future. Today it works better to call it 'Check if in Salesforce'
							enabled:	true,
							onClick:	function()
							{
					//NOTE: This command is not quite finished or even useful.
					// Today it is not an update. It is only a notification to whether Salesforce is hooked up to the app or not.
					// In the future, we want to take a more aggressive action to update salesforce.
								widget.ensureSaved
								(
									{
										message: 'You must save before updating Salesforce.',
									}
								)
								.done(function()
									{
										widget._validateInSalesforce('update')
											.done(function()
											{
												Errors.clear(element);
											});

									});

/*
								element.append('<div id="waitforsalesforce" display:none ><p>Waiting for Salesforce to respond...</p></div>');
								$("#waitforsalesforce").dialog(
									{
										closeOnEscape: false,
										dialogClass: 'no-close',
										height: 100,
										width: 215,
									}
								);
								$('#waitforsalesforce').dialog('widget').find(".ui-dialog-titlebar").hide();

								Applications.Service.outreachExistsInSalesforce(applicationId, widget.pageState.application.ProgramId)
									.done
									(function (exists) {
										$("#waitforsalesforce").remove();
										let gp = function () {
											Errors.clear(element);
										};

										if (exists !== String.empty)
										{
											let msg = $('<div>').html('<span>The following error(s) occurred validating the current outreach in Salesforce:</span><br />');
											let inner = $('<ul>');
											msg.append(inner);
											inner.append('<li>' + exists.replace('\r\n', '</li><li>') + '</li>'
												+ 'Press Ok to publish the application or press cancel to stop.');
											Dialogs.confirm
												(
												{
													className: 'SalesforceValidationError',
													width: 600,
													title: 'Salesforce validation error',
													message: msg
												}
												)
												.done
												(function () {
													gp();
												}
												)
												.fail(function () { Errors.set(element, exists, 'error'); });
										}
										else
											gp();
									}
									);
*/
							}
						}
					);
				}
				//#endregion
				//#region CompleteApp
				if(location.hostname === 'localhost')
				{
					popup.popupMenu
					(	'addMenu',
						{
							icon:		'eliza-icon-output',
							text:		'Capture CompleteApplication',
							enabled:	true,
							onClick:	function()
							{
								widget.ensureSaved
								(
									{
										message: 'You must save before generating the complete app.',
									}
								)
								.done
								(	function()
									{
										let versionId	= _.defaultTo(widget.pageState.appVersion && widget.pageState.appVersion.ID, 0);

										window.open('Services/CompleteApplicationHandler.ashx?appId=' + applicationId + '&versionId=' + versionId);
									}
								);
							}
						}
					);
				}
				//#endregion
				popup.focus();
			},
			//#endregion
			//#region _validateInSalesforce
			_validateInSalesforce:	function(actionLabel : string): JQueryPromise<void>
			{
				let widget = <Widget>this;
				let element = widget.element;
				return $.Deferred<void>(function(defer)
				{
					if(location.hostname === 'localhost')
						defer.resolve();
					else
					{

						element.append('<div id="waitforsalesforce" display:none ><p>Waiting for Salesforce to respond...</p></div>');
						$('#waitforsalesforce').dialog(
							{
								closeOnEscape: false,
								dialogClass: 'no-close',
								height: 100,
								width: 215,
							}
						);
						$('#waitforsalesforce').dialog('widget').find('.ui-dialog-titlebar').hide();

						Applications.Service.outreachExistsInSalesforce(widget.pageState.applicationId, widget.pageState.application.ProgramId)
						.done
						(	function(exists : string)
							{
								if(exists !== String.empty)
								{
									exists = exists.trimRight();
									let msg = $('<div>').html('<span>The following error(s) occurred validating this application in Salesforce:</span><br />');
									let inner = $('<ul>');
									msg.append(inner);
									inner.append('<li>' + exists.replace(/\u000d\u000a/g, '</li><li>') + '</li>');
									Dialogs.message('Salesforce validation error', msg).done(function () { Errors.set(element, exists, 'error'); defer.reject(exists); });
								}
								else
									defer.resolve();
							}
						)
						.fail(defer.reject)
						.always
						(	function()
							{
								$('#waitforsalesforce').remove();
							}
						);
					}
				}).promise();
			},
			//#endregion
			//#region override(page) activate
			activate:						function()
			{
				let widget	= <Widget>this;

				widget._super();
				let viewMode = widget.pageState.mode;

				if (widget.pageState.application instanceof Applications.EmailApplication)
				{
					SheetManager.execute
					(
						{
							visible:	[ '.modulesSheet', '.definitionsSheet' ],
							invisible:	[ '.previewSheet', '.profileSheet' ],
							minimize:	[ '.explorerSheet' ],
						}
					);
// not supported by Email yet...					$('.reviewNotesDisplay').reviewNotesDisplay('restore');
				}
				else
				{
					SheetManager.execute
					(
						{
							visible:	viewMode !== 'preview' ? [ '.modulesSheet', '.definitionsSheet', '.profileSheet' ]	: [ '.profileSheet', '.previewSheet' ],
							invisible:	viewMode !== 'preview' ? [ '.previewSheet' ]										: [ ],
							minimize:	viewMode !== 'preview' ? [ '.explorerSheet' ]										: [ '.explorerSheet', '.modulesSheet', '.definitionsSheet' ],
						}
					);
					$('.reviewNotesDisplay').reviewNotesDisplay('restore');
				}
			},
			//#endregion
			//#region override(page) deactivate
			deactivate:				function()
			{
				let widget	= <Widget>this;

				widget._super();
				SheetManager.execute
				(
					{
						restore:	[ '.explorerSheet' ],
						invisible:	[ '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ]
					}
				);
			},
			//#endregion
			//#region override(page) friendlyName
			friendlyName:	function(format)
			{
				let widget	= <Widget>this;
				let app		= widget.pageState.application;

				switch (format)
				{
					case 'middle':
					case 'full':
						return `Application ${app.Name}"`;
					default:
						return app.Name;
				}
			},
			//#endregion
			//#region saveModule
			saveModule:			function(module)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;

				return $.Deferred<void>(function(defer)
				{
					let moduleID	= module.ModuleId;

					widget.modulesToSave[moduleID]		= module;

					if(module instanceof Modules.FlowModule)
					{
						(application as Applications.FlowApplication).Flow		= ModuleReferences.ModuleReference.fromModule(module);
					}
					else
					if(module instanceof Modules.InboundModule)
					{
						(application as Applications.SpeechApplication).Inbound	= ModuleReferences.ModuleReference.fromModule(module);
					}
					else
					if(module instanceof Modules.OutboundModule)
					{
						(application as Applications.SpeechApplication).Outbound	= ModuleReferences.ModuleReference.fromModule(module);
					}
					else
					{
						let found = false;

						for(let i = 0; i < (application as Applications.SpeechApplication).Modules.length; ++i)
						{
							if((application as Applications.SpeechApplication).Modules[i].Reference === moduleID)
							{
								found = true;
								(application as Applications.SpeechApplication).Modules[i]	= ModuleReferences.ModuleReference.fromModule(module);
								break;
							}
						}

						if(!found)
							(application as Applications.SpeechApplication).Modules.push( ModuleReferences.ModuleReference.fromModule(module) );
					}

					widget._setOption('dirty', true);

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region saveProperties
			saveProperties:		function(properties)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;

				$.extend(application, properties);
				widget._setOption('title', application.Name);

				widget.pageState.fire('APPLICATION:propertiesUpdated');
			},
			//#endregion
			//#region createModule
			createModule:		function(moduleName)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;

				return $.Deferred<Modules.Module>(function(defer)
				{
					let newModule	= application.createModule();
					let baseName	= moduleName;
					let count		= 1;

					for(;;)
					{
						if(widget.checkModuleName(moduleName))
							break;
						else
							moduleName	= baseName + ' (' + ++count + ')';
					}

					Modules.Service.nextID()
					.done
					(	function(id)
						{
							newModule.Name				= moduleName;
							newModule.ModuleId			= +id;
							newModule.ApplicationId		= application.ApplicationId;

							(application as Applications.FlowApplication).Modules.push( ModuleReferences.ModuleReference.fromModule(newModule) );
							widget.pageState.fire('MODULE:created', newModule.ModuleId);

							widget._createModulePane(newModule, { openProperties: true, dirty: true, transient: true });
							widget._setOption('dirty', true);
							defer.resolve(newModule);
						}
					)
					.fail( function() { defer.fail(); } );
				}).promise();
			},
			//#endregion
			//#region openModule
			openModule:			function(moduleID, paneOptions?)
			{
				let widget			= <Widget>this;

				return $.Deferred<JQuery>(function(defer)
				{
					if(moduleID in widget.beingEdited)
						defer.resolve(widget.beingEdited[moduleID]);
					else
					if(moduleID in widget.panes)
						defer.resolve(widget.addPane(widget.panes[moduleID].pane('option', 'priority', 0), moduleID.toString()));
					else
					{
						widget._loadModule(moduleID, { priority: 0})
						.done
						(	function(module)
							{
								defer.resolve(widget.addPane(widget._createModulePane(module, paneOptions), moduleID.toString()));
							}
						);
					}
				}).promise();
			},
			//#endregion
			//#region activateModule
			activateModule:		function(moduleID, activateOptions)
			{
				let widget	= <Widget>this;

				return widget.openModule(moduleID)
				.done
				(	function(pane)
					{
						pane.pane('activate', activateOptions);
					}
				);
			},
			//#endregion
			//#region importModule
			importModule:	function(result)
			{
				let widget		= <Widget>this;
				let moduleID	= result.Module.ModuleId;

				if(result.NewDefinitions.length)
				{
					for(let i = 0; i < result.NewDefinitions.length; ++i)
					{
						widget.updateDefinition(result.NewDefinitions[i], result.Module.ModuleId);
					}
				}

				_.each
				(	result.NewLabels,
					function(guid, label)
					{
						widget.updateLabel(label, guid, result.Module.ModuleId);
					}
				);

				widget.modulesToSave[moduleID]	= result.Module;
				widget.pageState.fire('MODULE:imported', moduleID);

				widget.save()
				.done
				(	function()
					{
						widget.activateModule(moduleID);
					}
				);
			},
			//#endregion
			//#region deleteModule
			deleteModule:	function(moduleID)
			{
				let widget			= <Widget>this;
				let application		= widget.pageState.application;

				widget.pageState.fire('MODULE:deleting', moduleID);

				(application as Applications.FlowApplication).Modules	= _.filter((application as Applications.FlowApplication).Modules, function(v: any) { return v.Reference !== moduleID; });

				delete widget.loading[moduleID];
				delete widget.modulesToSave[moduleID];
				widget.modulesToDelete.push(moduleID);

				if(moduleID in widget.panes)
				{
					widget.panes[moduleID].find('[name=questionLabel], [name=transferLabel]').each
					(	function()
						{
							widget.removeDefinition(Definitions.questionPrefix + $(this).val(), moduleID);
							widget.removeLabel($(this).val(), moduleID);
						}
					);

					widget.panes[moduleID].pane('option', 'dirty', false);

					if(moduleID in widget.beingEdited)
					{
						widget.beingEdited[moduleID].pane('close')
						.done
						(	function()
							{
								delete widget.beingEdited[moduleID];
							}
						);
					}

					widget.panes[moduleID].remove();
					delete widget.panes[moduleID];
				}
				else
				{
					Modules.Service.labels(moduleID)
					.done
					(	function(labels)
						{
							for(let i = 0; i < labels.length; ++i)
							{
								widget.removeDefinition(Definitions.questionPrefix + labels[i], moduleID);
								widget.removeLabel(labels[i], moduleID);
							}
						}
					);
				}

				widget.pageState.fire('MODULE:deleted', moduleID);
				widget._setOption('dirty', true);
			},
			//#endregion
			//#region copyModule
			copyModule:		function(moduleID)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;
				let module		= widget.panes[moduleID].modulePane('getValue');
				var list		= [ module.serialize() ];

				if(module instanceof Modules.FlowModule)
				{
					for(var component of module.visitComponents())
					{
						if(component instanceof ModuleComponents.GoTo)
						{
							if(!_.some(list, (m) => m.ModuleId === component.Target.Reference))
								list.push(widget.panes[component.Target.Reference].modulePane('getValue'));
						}

						InternalClipboard.copy('modules', new InternalClipboard.Clipboard(list, application.serialize()));
					}
				}
				;
			},
			//#endregion
			//#region pasteModules
			pasteModules: function(activateModule = true, clipboard?, message?)
			{
				let widget			= <Widget>this;

		return ModulePasteResolver.resolve(widget.pageState.proxy, clipboard, message)
				.done
				(	function(modules)
					{
						_.each
						(	modules,
							function(module)
							{
								if(module.ModuleId in widget.panes)
								{
									//If we have a pane then it's an override of the flow, inbound or outbound module

									let flowApplication		= widget.pageState.application as Applications.FlowApplication;
									if(flowApplication.Flow.Reference !== module.ModuleId)
									{
										let speechApplication = widget.pageState.application as Applications.SpeechApplication;
										if(speechApplication.Inbound.Reference === module.ModuleId)
											speechApplication.Inbound.Name	= module.Name;
										else
										if(speechApplication.Outbound.Reference === module.ModuleId)
											speechApplication.Outbound.Name	= module.Name;
									}
								}
							}
						);

						_.each
						(	modules,
							function(module)
							{
								widget.pageState.fire('MODULE:paste', module.ModuleId);

								if(module.ModuleId in widget.panes)
									widget._populateModulePane(module, true);
								else
									widget._createModulePane(module, { dirty: true, transient: true });

								if(activateModule)
									widget.activateModule(module.ModuleId);
								else
									widget.openModule(module.ModuleId);
							}
						);
					}
				);
			},
			//#endregion
			//#region getModule
			getModule:							function(moduleID)
			{
				let widget	= <Widget>this;

				if(moduleID in widget.panes)
					return widget.panes[moduleID].modulePane('getValue');
				else
					return null;
			},
			//#endregion
			//#region getModules
			getModules: function()
			{
				let widget = <Widget>this;
				return widget.panes;
			},
			//#endregion
			//#region refresh
			// ASYNC returns promise
			// Resolve when:	no errors
			// Reject when:		errors
			refresh:			function(loadInitial)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;

				return $.Deferred<void>(function(defer)
				{
					widget.pageState.initTrackingCheckout();
					widget.loading	= {};

					Applications.Service.load(application.ApplicationId)
					.done
					(	function(newApplication)
						{
							$.extend(application.clear(), newApplication);

							$('.explorerSheet').explorerSheet('renameApplication', application.ProgramId, application.ApplicationId, application.Name);
							widget._setOption('dirty', false);

							widget.definitions	= $.extend({}, newApplication.Definitions);
							widget.labels		= $.extend({}, newApplication.Labels);

							widget.pageState.fire('PAGE:refresh');

							widget._loadAllModules(loadInitial)
							.done(defer.resolve)
							.fail(defer.reject);
						}
					);
				}).promise();
			},
			//#endregion
			//#region updateDefinition
			updateDefinition:				function(definition, moduleID?)
			{
				let widget			= <Widget>this;
				let application		= widget.pageState.application;
				let key				= definition.Name.toLowerCase();
				let operation		= null;

				if(_.isNil(moduleID))
				{
					if(key in application.Definitions)
					{
						if(!_.isEqual(application.Definitions[key], definition))
						{
							application.Definitions[key]	= definition;
							widget.definitions[key]			= definition;
							operation						= 'update';
						}
					}
					else
					{
						application.Definitions[key]	= definition;
						widget.definitions[key]			= definition;
						operation						= 'add';
					}
				}
				else
				{
					if(!(moduleID in widget.moduleDefinitions))
						widget.moduleDefinitions[moduleID]	= {};

					let md	= widget.moduleDefinitions[moduleID];

					if(key in application.Definitions)
					{
						if(!_.isEqual(application.Definitions[key], definition))
						{
							let from	= application.Definitions[key];

							if(key in md)
								from	= md[key].from;

							md[key]							= { operation: 'update', to: definition, from: from };
							application.Definitions[key]	= definition;
							operation						= 'update';
						}
					}
					else
					{
						let	from	= null;

						if(key in md)
							from	= md[key].from;

						md[key]							= { operation: 'update', to: definition, from: from };
						application.Definitions[key]	= definition;
						operation						= 'add';
					}
				}

				if(operation)
				{
					widget._setOption('dirty', true);

					widget.pageState.fire('DEFINITION:updated', key);
				}
			},
			//#endregion
			//#region removeDefinition
			removeDefinition:				function(definition, moduleID?)
			{
				let widget			= <Widget>this;
				let application		= widget.pageState.application;
				let key				= $.type(definition) === 'string' ? definition.toLowerCase() : definition.Name.toLowerCase();
				let dirty			= false;

				if(_.isNil(moduleID))
				{
					if(key in application.Definitions)
					{
						delete application.Definitions[key];
						delete widget.definitions[key];
						dirty	= true;
					}
				}
				else
				{
					if(!(moduleID in widget.moduleDefinitions))
						widget.moduleDefinitions[moduleID] = {};

					let md	= widget.moduleDefinitions[moduleID];

					if(key in application.Definitions)
					{
						let	from	= application.Definitions[key];

						if(key in md)
							from	= md[key].from;

						delete application.Definitions[key];
						delete widget.definitions[key];
						md[key]	= { operation: 'remove', from: from };
						dirty	= true;
					}
				}

				if(dirty)
				{
					widget._setOption('dirty', true);

					widget.pageState.fire('DEFINITION:removed', key);
				}
			},
			//#endregion
			//#region invalidateDefinition
			invalidateDefinition:			function(definition, newName)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.pageState.application;
				var bad			= [ definition.Name, newName ] as string[];

				if(definition instanceof Definitions.Variable)
				{
					_.each
					(	application.Definitions,
						function(def)
						{
							if(def instanceof Definitions.Alternation && (def.VariableName === definition.Name || def.VariableName === newName))
								bad.push(def.Name);
						}
					);
				}

				_.each
				(	widget.panes,
					function(pane)
					{
						pane.find('.definition, .promptList>[type=dynamicPrompt], .promptList [type=definitionFragment]').each
						(	function()
							{
								if(bad.includes($(this).text()))
								{
									if($(this).hasClass('definition'))
										$(this).definition('validate');
									else
									{
										let prompt	= $(this).closest('.promptList');

										prompt.promptList('setValue', (prompt.promptList('getValue') as PromptLists.PromptList).unbind().unmark());
									}
								}
							}
						);
					}
				);
			},
			//#region renameDefinition
			renameDefinition:			function(originalName: string, newName: string)
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				element.find('.assembly').assembly('renameDefinition', originalName, newName);
				if (widget.pageState.application.renameDefinition(originalName, newName))
					widget._setOption('dirty', true);
			},
			//#endregion
			//#region updateLabel
			updateLabel:				function(label, id, moduleID?)
			{
				let widget			= <Widget>this;
				let application		= widget.pageState.application;
				let dirty			= false;

				if(_.isNil(moduleID))
				{
					if(label in application.Labels)
					{
						if(application.Labels[label] !== id)
						{
							application.Labels[label]	= id;
							widget.labels[label]		= id;
							dirty						= true;
						}
					}
					else
					{
						application.Labels[label]	= id;
						widget.labels[label]		= id;
						dirty						= true;
					}
				}
				else
				{
					if(!(moduleID in widget.moduleLabels))
						widget.moduleLabels[moduleID] = {};

					let ml	= widget.moduleLabels[moduleID];

					if(label in application.Labels)
					{
						if(application.Labels[label] !== id)
						{
							let from	= application.Labels[label];

							if(label in ml)
								from	= ml[label].from;

							application.Labels[label]	= id;
							ml[label]					= { operation: 'update', to: id, from: from };

							dirty	= true;
						}
					}
					else
					{
						let	from	= null;

						if(label in ml)
							from	= ml[label].from;

						application.Labels[label]	= id;
						ml[label]					= { operation: 'update', to: id, from: from };

						dirty	= true;
					}
				}

				if(dirty)
				{
					widget._setOption('dirty', true);
					widget.pageState.fire('LABEL:updated', label, id);
				}
			},
			//#endregion
			//#region removeLabel
			removeLabel:				function(label, moduleID?)
			{
				let widget			= <Widget>this;
				let application		= widget.pageState.application;
				let dirty			= false;

				if(_.isNil(moduleID))
				{
					if(label in application.Labels)
					{
						delete application.Labels[label];
						delete widget.labels[label];
						dirty = true;
					}
				}
				else
				{
					if(!(moduleID in widget.moduleLabels))
						widget.moduleLabels[moduleID] = {};

					let ml = widget.moduleLabels[moduleID];

					if(label in application.Labels)
					{
						let from	= application.Labels[label];

						if(label in ml)
							from	= ml[label].from;

						delete application.Labels[label];
						delete widget.labels[label];
						ml[label]	= { operation: 'remove', from: from };

						dirty = true;
					}
				}

				if(dirty)
				{
					widget._setOption('dirty', true);
					widget.pageState.fire('LABEL:removed', label);
				}
			},
			//#endregion
			//#region checkLabel
			checkLabel:						function(label, id)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;

				return (!(label in application.Labels) || application.Labels[label] === id);// && (!(label in widget.labels) || widget.labels[label] === id);
			},
			//#endregion
			//#region discardModuleChanges
			discardModuleChanges:	function(module)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;

				//#region remove any pending definition updates for the module
				if(module.ModuleId in widget.moduleDefinitions)
				{
					_.each
					(	widget.moduleDefinitions[module.ModuleId],
						function(change, key)
						{
							if(change.from)
							{
								application.Definitions[key]	= change.from;
								widget.pageState.fire('DEFINITION:updated', key);
							}
							else
							{
								delete application.Definitions[key];
								widget.pageState.fire('DEFINITION:removed', key);
							}
						}
					);
					delete widget.moduleDefinitions[module.ModuleId];
				}
				//#endregion
				//#region remove any pending label updates for the module
				if(module.ModuleId in widget.moduleLabels)
				{
					_.each
					(	widget.moduleLabels[module.ModuleId],
						function(change, label)
						{
							if(change.from)
								application.Labels[label]		= change.from;
							else
								delete application.Labels[label];
						}
					);
					delete widget.moduleLabels[module.ModuleId];
				}
				//#endregion

				widget._populateModulePane(module);
			},
			//#endregion
			//#region copy
			copy:							function()
			{
				let widget		= <Widget>this;
				let application	= $.extend(true, {}, widget.pageState.application);

				application.Definitions	= $.extend({}, widget.definitions);
				application.Labels		= $.extend({}, widget.labels);

				_.each
				(	widget.moduleDefinitions,
					function(changes)
					{
						_.each
						(	changes,
							function(change, key)
							{
								if(change.operation === 'update')
									application.Definitions[key]	= change.to;
								else
									delete application.Definitions[key];
							}
						);
					}
				);

				_.each
				(	widget.moduleLabels,
					function(changes)
					{
						_.each
						(	changes,
							function(change, label)
							{
								if(change.operation === 'update')
									application.Labels[label]		= change.to;
								else
									delete application.Labels[label];
							}
						);
					}
				);

				let copy			= new Applications.CompleteApplication();
				copy.Application	= Applications.deserialize(application);

				_.each
				(	widget.panes,
					function(pane, moduleID)
					{
						copy.Modules[moduleID] = pane.modulePane('getValue');
					}
				);

				return copy.serialize();
			},
			//#endregion
			//#region toggleEditing
			toggleEditing:		function()
			{
				let widget	= <Widget>this;
				if(widget.pageState.isEditable)
					widget._doneEditing(false);
				else
					widget.startEditing(false);
			},
			//#endregion
			//#region startEditing
			// Editing will be started only after checking if the user is allowed
			// * autoCheckOut - When false, the user is explicitly requesting a check out.
			// When true, this will start editing if the user already has a check out.
			startEditing:		function(autoCheckOut)
			{
				let widget	= <Widget>this;
				return $.Deferred<void>(function(defer)
				{
					let protection;

					widget.element.append
					(	protection = $('<div class="protection startEditing">')
						.on('mousedown mouseup mouseover mousemove keydown keyup', function(event) { event.preventDefault(); event.stopPropagation(); })
					);
					defer.always
					(	function()
						{
							protection.remove();
						}
					);

					if (autoCheckOut)
						protection.hide();

					widget.autoCheckedOut = false;
					Versioning.checkOut(widget.pageState.proxy(), autoCheckOut)
					.done
					(	function()
						{
							if (autoCheckOut)
							{
								widget.autoCheckedOut = true;
								protection.show();
							}

							let msg;
							let ms = 4000;
							let fn = function()
							{
								if (widget.options.editingBalloons)
									Bubble.show
									(
										{
											className:	'user',
											my:			'right top',
											at:			'right bottom',
											of:			$('.logoutButton'),
											contents:	$('<p>').append(msg.replace('{0}', widget.pageState.application.Name)),
											duration:   ms
										}
									);
								defer.resolve();
							};

							msg = 'You have checked out {0}.';
							if (autoCheckOut)
							{
								msg = 'Resume editing {0}.<br />You already have checked it out.';
								let whenDetailsCompleted = Versioning.getCheckOutDetails(widget.pageState.applicationId);
								whenDetailsCompleted.done(function(details: any)
								{
									msg += '<br />Check out occurred at ' + details.CheckedOutTimestamp.format('shortDateTime') + '.';
									ms = 8000;
									fn();
								});
								whenDetailsCompleted.fail(fn);	// we can live with the error
							}
							else
								fn();

							widget.pageState.editable(true);
						}
					)
					.fail
					(	function()
						{
							widget.pageState.editable(false);
							widget._updateToolbar(null);
							defer.reject();
						}
					)
					;
				}).promise();
			},
			//#endregion
			//#region override closePane
			closePane:			function(pane)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let moduleID	= pane.attr('key');

				if(/^[1-9][0-9]*$/.test(moduleID))
				{
					delete widget.beingEdited[moduleID];
					element.find('.ui-tabs').append(pane.removeClass('ui-tabs-panel').removeClass('ui-corner-bottom').removeAttr('area-labeledby').removeAttr('aria-hidden').removeAttr('role'));
				}
				else
					widget._super(pane);
			},
			//#endregion
			//#region override(page) canSave
			canSave:					function()
			{
				let widget	= <Widget>this;

				return _.every(_.values(widget.panes), (pane) => { return pane.pane('canSave'); } );
			},
			//#endregion
			//#region search
			search:		function(options)
			{
				$('.searchDisplay').searchDisplay('option', options || {}).searchDisplay('restore');
			},
			//#endregion
			//#region checkModuleName
			checkModuleName:	function(name, id)
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;
				name			= name.toLowerCase();

				if(application instanceof Applications.FlowApplication && name === application.Flow.Name.toLowerCase() && application.Flow.Reference !== id)
					return false;
				else
				if(application instanceof Applications.SpeechApplication && name === application.Inbound.Name.toLowerCase() && application.Inbound.Reference !== id)
					return false;
				else
				if(application instanceof Applications.SpeechApplication && name === application.Outbound.Name.toLowerCase() && application.Outbound.Reference !== id)
					return false;
				else
				if(_.find((application as Applications.SpeechApplication).Modules, function(r: any) { return name === (r.Name && r.Name.toLowerCase()) && r.Reference !== id; }))
					return false;
				else
				if(_.find(widget.panes, function(pane: JQuery, moduleID) { return name === pane.pane('option', 'title').toLowerCase() && +moduleID !== id; }))
					return false;
				else
					return true;
			},
			//#endregion
			//#region checkOut
			checkOut:					function(userName)
			{
				let widget	= <Widget>this;

				widget.pageState.checkedOut(userName);
			},
			//#endregion
			//#region checkIn
			checkIn:					function()
			{
				let widget	= <Widget>this;

				widget.pageState.checkedIn();
			},
			//#endregion
			//#region previewStart
			previewStart:					function()
			{
				let	widget	= this;
				let element	= widget.element;

				widget.pageState.mode	= 'preview';
				$('.previewSheet').previewSheet('reset');
			},
			//#endregion
			//#region override(assembly) previewFrom
			previewFrom:				function(id)
			{
				let	widget	= this;
				let element	= widget.element;

				widget.pageState.mode	= 'preview';
				$('.previewSheet').previewSheet('reset').previewSheet('runFrom', id);
			},
			//#endregion
			//#region override(assembly) previewOne
			previewOne:				function(id)
			{
				let	widget	= this;
				let element	= widget.element;

				widget.pageState.mode	= 'preview';
				$('.previewSheet').previewSheet('reset').previewSheet('runOne', id);
			},
			//#endregion
			//#region override(assembly) previewStop
			previewStop:				function()
			{
				let	widget	= this;
				let element	= widget.element;

				widget.pageState.mode	= 'normal';
			},
			//#endregion
			//#region autoSave
			autoSave:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(arguments.length > 0)
				{
					let save		= arguments[0];
					let snapShot	= new Applications.SnapShot(save);
					widget.applySnapShot(snapShot);
					widget.pageState.editable(true);

					return element;
				}
				else
				if(_.isEmpty(widget.loading) && widget.pageState.isEditable)
				{
					let save				= new Applications.SnapShot();
					save.isDirty			= options.dirty;
					save.application		= widget.pageState.application;
					save.reopenModuleIds	= _.map(_.keys(widget.beingEdited), (key) => +key);
					save.moduleDefinitions	= widget.moduleDefinitions;
					save.moduleLabels		= widget.moduleLabels;
					save.definitions		= widget.definitions;
					save.labels				= widget.labels;

					_.each
					(	widget.panes,
						function(pane, moduleID)
						{
							save.modules[moduleID]			= pane.modulePane('getValue');
							save.moduleIsDirty[moduleID]	= pane.pane('option', 'dirty') === true;
						}
					);

					return save;
				}
				else
					return null;
			},
			//#endregion
			//#region applySnapShot
			// Populates the ApplicationPage from a ApplicationSnapShot object.
			// args - Must be an ApplicationSnapShot
			applySnapShot:	function(snapShot)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let application					= snapShot.application;
				widget.pageState.application	= application;
				widget.beingEdited				= {};
				widget.panes					= {};
				widget.loading					= {};
				widget.moduleDefinitions		= snapShot.moduleDefinitions;
				widget.moduleLabels				= snapShot.moduleLabels;
				widget.definitions				= snapShot.definitions;
				widget.labels					= snapShot.labels;
				widget.modulesToDelete			= [];
				widget.modulesToSave			= {};

				element.find('.ui-tabs .ui-tabs-nav').find('li').remove();
				element.find('.ui-tabs').tabs('refresh');
				element.find('.pane').pane('option', 'abort', true).remove();
				element.attr('applicationID',	application.ApplicationId);
				widget._setOption('title', application.Name);

				_.each
				(	snapShot.modules,
					function(module)
					{
						if(snapShot.reopenModuleIds.includes(module.ModuleId))
							widget.openPane(widget._createModulePane(module, { dirty: snapShot.moduleIsDirty[module.ModuleId], priority: 0 }), module.ModuleId.toString());
						else
							widget._createModulePane(module, { dirty: snapShot.moduleIsDirty[module.ModuleId] });
					}
				);
			},
			//#endregion
			//#region setValue
			setValue:					function(application)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.pageState.application	= application;

				widget.beingEdited			= {};
				widget.panes				= {};
				widget.moduleDefinitions	= {};
				widget.moduleLabels			= {};
				widget.modulesToDelete		= [];
				widget.modulesToSave		= {};
				widget.definitions			= $.extend({}, application.Definitions);
				widget.labels				= $.extend({}, application.Labels);
				widget.loading				= {};

				element.find('.ui-tabs .ui-tabs-nav').find('li').remove();
				element.find('.ui-tabs').tabs('refresh');
				element.find('.pane').pane('option', 'abort', true).remove();

				element.attr('applicationID',	application.ApplicationId);
				widget._setOption('title', application.Name);

				Versioning.Service.getCurrentVersionNumber(application.ApplicationId)
				.done
				(	function(version)
					{
						widget.versionNumber	= version;
					}
				);

				//#region validate properties and open the properties page if invalid
				application.validateProperties()
				.done
				(	function(ok)
					{
						if(ok)
						{
							widget._loadAllModules(true)
							.done
							(	function()
								{
									widget.startEditing(true);	// this only starts editing if the current user is already checked out
								}
							);
						}
						else
						{
							widget.startEditing(false)
							.done
							(	function()
								{
									widget.pageState.editable(true);

									Dialogs.pane
									(
										{
											title:	'Properties',
											width:	830,
											pane:	$.eliza.applicationPropertiesPane( { pageState: widget.pageState.proxy, openInitial: true } ).element
										}
									)
									.done
									(	function()
										{
											widget._loadAllModules(true);
										}
									)
									.fail
									(	function()
										{
											widget.pageState.preventCheckInPrompt();
											widget.close();
										}
									);
								}
							);
						}
					}
				);
				//#endregion
			},
			//#endregion
			//#region val
			val:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				//#region set
				if(arguments.length > 0)
				{
					widget.setValue(arguments[0]);

					return element;
				}
				//#endregion
				//#region get
				else
				{
					return widget.pageState.application;
				}
				//#endregion
			},
			//#endregion
			//#region configureForVersion
			// Establishes a different look and the AppVersion object on PageState.
			// When in use:
			// * Check out/in button is removed
			// * Style sheets are changed to ensure the user recognizes the difference
			//   Doing this on the app page is manditory. Try to do it for sheets and displays too.
			// * The titlebar of the App window identifies the version timestamp
			// * Hide errors pane
			// Designed to set one-way. Always open a new ApplicationPage
			// before creating a version or restoring live.
			configureForVersion:	function(appVersion)
			{
				let widget = <Widget>this;
				widget.pageState.appVersion = appVersion;
				widget._setOption('title', `${widget.pageState.application.Name}:  Version ${appVersion.VersionNumber} created ${appVersion.Created.format('shortDateTime')} by ${appVersion.UserDisplayName}`);
				widget._setOption('theme', 'VersionTheme');
				widget.element.find('[name=showCurrentVersion]').show();
				widget.element.find('[name=replaceCurrentVersion]').show();
				$('.errorDisplay').display('close');
			},
			//#endregion
			//#region getPageState
			getPageState:				function()
			{
				let widget	= <Widget>this;

				return widget.pageState.proxy();
			},
			//#endregion
			//#region generateAppPackage
			generateAppPackage:			function()
			{
				let widget						= <Widget>this;
				let element						= widget.element;
				let applicationId				= widget.pageState.applicationId;
				let versionId					= 0;
				let continueIfMissingPrompts	= Stash.local.getItem('continueIfMissingPrompts')  === 'true';
				let continueIfMissingGrammars	= Stash.local.getItem('continueIfMissingGrammars') === 'true';
				continueIfMissingGrammars		= false;	// not sure why this is overrides the setting...

				if(widget.pageState.appVersion != null)
					versionId = widget.pageState.appVersion.ID;

				let checkErrorDisplay = function()
				{
					return $.Deferred(function(defer)
					{
						if (element.find('[errorID]').length > 0)
						{
							$('.errorDisplay').display('restore');
							Dialogs.message
							(	'App Package creation error',
								'The App Package could not be generated until the errors shown below are fixed.'
							)
							.always(defer.reject);
						}
						else
							defer.resolve();
					}).promise();
				};

				let checkBindings = function ()
				{
					return $.Deferred(function(defer)
					{
						Errors.clear(element);

						Applications.Service.validateApplication(applicationId, versionId, continueIfMissingPrompts, continueIfMissingGrammars)
						.done
						(	function(errors)
							{
								if(errors.length === 0)
									defer.resolve();
								else
								{
									let errorStr = '';

									for(let i = 0; i < errors.length; i++)
									{
										errorStr += errors[i];
										errorStr += '\n';
									}

									if(errorStr.length > 0)
										Errors.set(element, errorStr, 'error');

									$('.searchDisplay').display('restore').display('option', 'mode', 'prompt').display('option', 'searchIn', 'all');
									Dialogs.message
									(	'App Package creation error',
										'App package cannot be created until all marking and binding errors are fixed. Use the Search window to find marking or binding errors.'
									)
									.always(defer.reject);
								}
							}
						)
						.fail(defer.reject);
					}).promise();
				};

				let checkSalesForce = function()
				{
					return $.Deferred(function(defer)
					{
						widget.ensureSaved
						(
							{
								message: 'You must save before generating a Speech Application Package.',
							}
						)
						.done
						(	function ()
							{
								widget._validateInSalesforce('generate')
								.done(() => defer.resolve())
								.fail(defer.reject);
							}
						)
						.fail(defer.reject);
					}).promise();
				};

				let checkForCheckedIn = function()
				{
					return $.Deferred(function(defer)
					{
						if (widget.pageState.isAppVersion)
							defer.resolve();
						else
						{
							Versioning.getCheckOutState(widget.pageState.applicationId)
							.done
							(	function(state)
								{
									if(state === 0)
										defer.resolve();
									else
									{
										Versioning.getCheckOutDetails(widget.pageState.applicationId).
										done
										(	(details: Versioning.CheckOutDetails) =>
											{
												let msg = state !== 1
												?	'You have this application checked out. '
												:	`This application checked out to ${details.UserName}. `;

												Dialogs.message
												(	'Cannot continue',
													msg + 'It must be checked in before an Application Package can be generated.'
												)
												.always(defer.reject);
											}
										)
										.fail(defer.reject);
									}
								}
							)
							.fail(defer.reject);
						}
					}).promise();
				}

				$.when(checkErrorDisplay())
				.then(checkBindings)
				.then(checkSalesForce)
				.then(checkForCheckedIn)
				.done
				(	function()
					{
						Errors.clear(element);

						window.open
						(	'Services/AppPackageHandler.ashx?appId='
							+ applicationId
							+ '&versionId='
							+ versionId
							+ '&continueIfMissingPrompts='
							+ continueIfMissingPrompts
							+ '&continueIfMissingGrammars='
							+ continueIfMissingGrammars
						);
					}
				);
			},
			//#endregion
			//#region publish
			publish: function ()
			{
				let widget = <Widget>this;
				let element = widget.element;
				let applicationId = widget.pageState.applicationId;

				widget.showErrorsPreventingDistribution('From email address & Subject must be set on each language in Application Properties.')
				.done(function() {
					let continuation = function()
					{
						widget.ensureSaved
							(
								{
									message: 'You must save before publishing.',
								}
							)
							.done
							(function()
								{
									let publishApplication = function()
									{
										let versionId = 0;
										if (widget.pageState.appVersion != null)
											versionId = widget.pageState.appVersion.ID;

										Ajax<string>('Applications', 'PublishApplication', { applicationId: applicationId, versionId: versionId })
											.done(function(error: string)
												{
													if (error.length > 0)
														Dialogs.message('Publish application failed', error);
													else
														Dialogs.message('Publish application', 'The application was successfully published');
												}
											);
									};
									widget._validateInSalesforce('publish')
										.done(function()
										{
											Errors.clear(element);
											publishApplication();
										})/*
										.fail(function (error: string)
										{
										  //  Errors.set(element, error, 'error');
										});*/
/*
									element.append('<div id="waitforsalesforce" display:none ><p>Waiting for Salesforce to respond...</p></div>');
									$("#waitforsalesforce").dialog(
										{
											closeOnEscape: false,
											dialogClass: 'no-close',
											height: 100,
											width: 215,
										}
									);
									$('#waitforsalesforce').dialog('widget').find(".ui-dialog-titlebar").hide();

									Applications.Service.outreachExistsInSalesforce(applicationId, widget.pageState.application.ProgramId)
										.done
										(function(exists) {
												$("#waitforsalesforce").remove();
												let gp = function()
												{
												};

												if (exists !== String.empty)
												{
													Dialogs.confirm
														(
															{
																className: 'SalesforceValidationError',
																width: 600,
																title: 'Salesforce validation error',
																message: 'The following error occurred validating the current outreach in Salesforce:\n' +
																	exists +
																	'Press Ok to publish the application or press cancel.'
															}
														)
														.done
														(function() {
																gp();
															}
														)
														.fail(function() { Errors.set(element, exists, 'error'); });
												}
												else
													gp();
											}
										);
*/
								}
							);
					}; // function continuation


					if (widget.pageState.isAppVersion)
						continuation();
					else
					{
						let whenCheckStateComplete = Versioning.getCheckOutState(widget.pageState.applicationId);
						whenCheckStateComplete.done(function(state) {
							if (state === 0)
								continuation();
							else
							{
								Versioning.getCheckOutDetails(widget.pageState.applicationId).done((details: Versioning.CheckOutDetails) =>
								{
									let msg = state !== 1
										? 'You have this application checked out. '
										: `This application checked out to ${details.UserName}. `;
									Dialogs.message('Cannot continue', msg + 'It must be checked in before it can be published.');
								});
							}
						});
					}
				});
			},
			//#endregion
			//#region componentRecordingList
			componentRecordingList:			function(component, moduleID, moduleName, voiceTalentName)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				Applications.Service.componentRecordingList(widget.pageState.application as Applications.SpeechApplication, component, moduleID, moduleName, voiceTalentName)
				.done
				(	function(report)
					{
						if(widget.beingEdited['recordingList'])
							widget.beingEdited['recordingList'].recordingListPane('option', 'report', report).pane('activate');
						else
							widget.openPane( $('<article>').recordingListPane( { pageState: widget.pageState.proxy, report: report } ), 'recordingList' );
					}
				);
			},
			//#endregion
			//#region allPanes
			allPanes:						function()
			{
				let widget	= <Widget>this;
				let jq		= $();

				_.each(widget.panes, (pane) => jq = jq.add(pane));

				return jq;
			},
			//#endregion
			//#region showErrorsPreventingDistribution
			/**
			 * Displays an message box with errors if there are any that prevent distribution.
			 *
			 * @returns {JqueryPromise} where
			 *  done - no errors.
			 *  fail - errors found. Parameter contains a string array of messages.
			 */
			showErrorsPreventingDistribution: function(messageForErrorDisplay: string)
			{
				let widget	= <Widget>this;

				return	$.Deferred<string[]>(function(defer)
				{
					let app = widget.val();
					let messages = app.FindErrorsPreventingDistribution();
					if (messages.length)
					{
						let liTags = $('<ul>');
						for (var i = 0; i < messages.length; i++)
							liTags.append($('<li>').css('margin-bottom', '4px').html(messages[i].replace('[', '<b>').replace(']', '</b>')));

						let body = $('<div>')
							.append(
								$('<span>').text('The following errors must be fixed first:'),
								liTags
							);
						Errors.set(widget.element.find('button[name=properties]'), messageForErrorDisplay);
						Dialogs.message('Fix errors first', body, { width: 600 })
							.always(function() {
								defer.reject(messages);
							});
					}
					else
					{
						Errors.clear(widget.element.find('button[name=properties]'));
						defer.resolve();
					}
				}).promise();
			}
			//#endregion
		}
	);
}


interface JQuery
{
	applicationPage(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	applicationPage(options?: Widget.ApplicationPage.Options, element?: JQuery): Widget.ApplicationPage.Widget;
}


