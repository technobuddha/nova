namespace Widget.ProfileSheet
{
	import Menu = Widget.PopupMenu.Menu;
	export type Profile	= StringDictionary<string>

	export interface Options	extends Widget.Satellite.Options
	{
	}

	export interface Widget		extends Widget.Satellite.Widget
	{
		options:																									Options;

		application:																								Applications.Application;
		module:																										JQuery;
		assembly:																									JQuery;
		profile:																									Profile;

		_updateStash():																								void;
		_enableFilter(flag: boolean):																				void;
		_filterIsActive():																							boolean;
		_executeFilter():																							void;
		_clearFilter():																								void;
		_scan(module: Modules.Module, assembly: JQuery):															Array<string>;
		_scanComponents(definitions: Array<string>, components: Array<ModuleComponents.ModuleComponent>):			void;
		_scanComponent(definitions: Array<string>, component: ModuleComponents.ModuleComponent):					void;
		_scanCondition(definitions: Array<string>, condition: Conditions.Condition):								void;
		_scanPrompt(definitions: Array<string>, prompts: PromptLists.PromptList):									void;
		_scanDefinition(definitions: Array<string>, definition: string):											void;
		_loadDefinitions(application: Applications.Application):													void;
		_onUserProfileChange(key: string, value: string, container: JQuery):										void;
		_refresh():																									void;
		_needsGMTList(definition: Definitions.Definition):															boolean;
		val():																										any;
		reportError(filterName: string, errorMessage: string):														void;
	}

	$.widget
	(	'eliza.profileSheet',
		$.eliza.sheet,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Profiles',
				icon:				'eliza-icon-profile',
				supportsPageTheme:	true,
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let onOffID	= $.uniqueId();

				widget._super();
				widget.profile		= JSON.parse(Stash.local.getItem('profile')) || {};
				if(Object.isNullUndefinedOrEmpty(widget.profile['User MessageCount']))
					widget.profile['User MessageCount']	= '0';
				widget._updateStash();

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('profileSheet')
				//#region button-bar
				.append
				(	$('<div class="button-bar ui-widget-content">')
					//#region filter
					.append( $('<label>').text('Filter').attr('for', onOffID) )
					.append
					(	$('<div name="filter">').prop('id', onOffID).onoffSwitch().val(false)
						.on
						(	'change',
							function()
							{
								if($(this).val())
									widget._executeFilter();
								else
								{
									widget._clearFilter();
									widget._refresh();
								}
							}
						)
					)
					//#endregion
				)
				//#endregion
				.append( $('<div class="contents ui-widget-content">') )
				//#region sheet:maximize sheet:show
				.on
				(	'sheet:maximize sheet:restore',
					function()
					{
						widget._refresh();
					}
				);
				//#endregion

				widget._enableFilter(false);
				widget._refresh();
			},
			//#endregion
			//#region override(satelite) _userMenu
			_userMenu:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					{	icon:		'ui-icon-folder-open',
						text:		'Open…',
						separator:	false,
						enabled:	true,
						onClick:	function()
						{
							$('<input type="file" accept="application/json">')
							.on
							(	'change',
								function(fevent)
								{
									let	input		= fevent.target;
									let reader		= new FileReader();

									reader.onload	= function()
									{
										widget.profile	= JSON.parse(reader.result);

										widget._refresh();
									};

									reader.readAsText((input as HTMLInputElement).files[0]);
								}
							)
							.trigger('click');
						}
					} as Menu,
					{	icon:		'ui-icon-disk',
						text:		'Save…',
						separator:	false,
						enabled:	true,
						onClick:	function()
						{
							let blob		= new Blob([JSON.stringify(widget.profile)], { type: 'application/json;charset=utf-8' });

							saveAs(blob, 'profile.json', true);
						}
					} as Menu,
					{	icon:		'ui-icon-cancel',
						text:		'Clear',
						separator:	false,
						enabled:	true,
						onClick:	function()
						{
							widget.profile	= {};
							widget._refresh();
							widget._executeFilter();
						}
					} as Menu,
					{	icon:		'eliza-icon-filter',
						text:		'Apply Filter',
						separator:	true,
						enabled:	widget._filterIsActive(),
						onClick:	function()
						{
							widget._executeFilter();
						}
					} as Menu,
				];
			},
			//#endregion
			//#region _updateStash
			_updateStash:				function()
			{
				let widget	= <Widget>this;

				Stash.local.setItem('profile', JSON.stringify(widget.profile));
				widget.satelliteState.profile	= widget.profile;
			},
			//#endregion
			//#region _enableFilter
			_enableFilter:					function(flag)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('[name=filter]').toggleClass('ui-state-disabled', !flag);

				if(flag)
					element.find('[name=filter] input').removeAttr('disabled');
				else
					element.find('[name=filter] input').attr('disabled', 'disabled').prop('checked', false);
			},
			//#endregion
			//#region _filterIsActive
			_filterIsActive:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.find('[name=filter] input').prop('checked');
			},
			//#endregion
			//#region _executeFilter
			_executeFilter:				function()
			{
				let widget	= <Widget>this;

				if(widget.application && widget.module && widget.assembly)
				{
					widget._clearFilter();

					if(widget._filterIsActive())
						widget.assembly.assembly('test', widget.profile);
				}
			},
			//#endregion
			//#region _clearFilter
			_clearFilter:				function()
			{
				let widget	= <Widget>this;

				if(widget.assembly)
				{
					widget.assembly.find('.moduleComponent.filtered').removeClass('filtered');
				}
			},
			//#endregion
			//#region _scan
			_scan:					function(module, assembly)
			{
				let widget		= <Widget>this;
				let definitions	= new Array<string>();

				if(module instanceof Modules.FlowModule)
				{
					if(assembly.hasClass('main'))
						widget._scanComponents(definitions, module.Components);
				}
				else
				if(module instanceof Modules.InboundModule)
				{
					if(assembly.hasClass('main'))
						widget._scanComponents(definitions, module.Components[assembly.attr('lang')]);
					else
					if(assembly.hasClass('endOfCampaignMessage'))
						widget._scanComponents(definitions, module.EndOfCampaignMessage[assembly.attr('lang')]);
				}
				else
				if(module instanceof Modules.OutboundModule)
				{
					if(assembly.hasClass('main'))
						widget._scanComponents(definitions, module.Components[assembly.attr('lang')]);
					else
					if(assembly.hasClass('answeringMachine'))
						widget._scanComponents(definitions, module.AnsweringMachine[assembly.attr('lang')]);
				}
				else
				if(module instanceof Modules.SpeechModule)
				{
					if(assembly.hasClass('main'))
						widget._scanComponents(definitions, module.Components[assembly.attr('lang')]);
				}

				definitions.forEach
				(	function(definition)
					{
						if(!(definition in widget.profile))
						{
							widget.profile[definition]	= null;
						}
					}
				);

				return definitions;
			},
			//#endregion
			//#region _scanComponents
			_scanComponents:			function(definitions, components)
			{
				let widget	= <Widget>this;

				if(components)
				{
					$.each
					(	components,
						function(i, component)
						{
							widget._scanComponent(definitions, component);
						}
					);
				}
			},
			//#endregion
			//#region _scanComponent
			_scanComponent:				function(definitions, component)
			{
				let widget		= <Widget>this;

				if(component)
				{
					//#region moduleAction
					if(component instanceof ModuleComponents.ModuleAction)
					{
						switch(component.ActionType)
						{
							case 'SetDefinition':
							{
								widget._scanPrompt(definitions, component.ActionValue);
								break;
							}
						}
					}
					//#endregion
					//#region conditionBlock
					else
					if(component instanceof ModuleComponents.ConditionBlock)
					{
						widget._scanCondition(definitions, component.Condition);
						widget._scanComponents(definitions, component.ConditionContents);
					}
					//#endregion
					//#region loopBlock
					else
					if(component instanceof ModuleComponents.LoopBlock)
					{
						widget._scanComponents(definitions, component.LoopContents);
					}
					//#endregion
					//#region question
					else
					if(component instanceof ModuleComponents.Question)
					{
						if(component.QuestionType === 'Normal')
						{
							let key	= Definitions.questionPrefix + component.QuestionLabel;

							widget._scanDefinition(definitions, key);
							widget._scanPrompt(definitions, component.QuestionPrompt);
							_.each(component.PardonMes, (pm) => widget._scanPrompt(definitions, pm));
						}
						else
						if(component.QuestionType === 'OpenEnded')
						{
							widget._scanPrompt(definitions, component.QuestionPrompt);
						}
						else
						if(component.QuestionType === 'Hold')
						{
							widget._scanPrompt(definitions, component.HoldPrompt);
							widget._scanPrompt(definitions, component.QuestionPrompt);
							widget._scanPrompt(definitions, component.ReadyPrompt);
						}
					}
					//#endregion
					//#region statement
					else
					if(component instanceof ModuleComponents.Statement)
					{
						widget._scanPrompt(definitions, component.Prompts);
					}
					//#endregion
					//#region transfer
					else
					if(component instanceof ModuleComponents.Transfer)
					{
						widget._scanPrompt(definitions, component.TransferNumber);
						widget._scanPrompt(definitions, component.CallerID);
						widget._scanPrompt(definitions, component.Intro);
						widget._scanPrompt(definitions, component.Music);
						widget._scanPrompt(definitions, component.Whisper);
						widget._scanPrompt(definitions, component.Presence);
						widget._scanPrompt(definitions, component.IvrNavigation);
						widget._scanPrompt(definitions, component.PostAccept);
					}
					//#endregion
					//#region moduleCase
					else
					if(component instanceof ModuleComponents.ModuleCase)
					{
						if (component instanceof ModuleComponents.ModuleSelect)
							widget._scanDefinition(definitions, component.DefinitionName);
						widget._scanComponents(definitions, component.When);
						widget._scanComponents(definitions, component.Otherwise);
					}
					//#endregion
				}
			},
			//#endregion
			//#region _scanCondition
			_scanCondition:				function(definitions, condition)
			{
				let widget		= <Widget>this;

				if(condition)
				{
					//#region ConditionExpression
					if(condition instanceof Conditions.ConditionExpression)
					{
						widget._scanDefinition(definitions, condition.ConditionVariable);
						if(condition instanceof Conditions.ConditionDateExpression)
						{
							if(condition.ValueSource == 'DEFINITION')
							{
								for (let i = 0; i < condition.ConditionValues.length; i++)
									widget._scanDefinition(definitions, condition.ConditionValues[i]);
							}
						}
						else
						if(condition instanceof Conditions.ConditionDateIntervalExpression)
						{
							if (condition.ConditionValues.length)
								widget._scanDefinition(definitions, condition.ConditionValues[0]);
						}

						if(condition.ConditionVariable)
						{
							let def = widget.application.Definitions[condition.ConditionVariable.toLowerCase()];
							if (def instanceof Definitions.Schedule)
								if (def.GMTSourceDefinition)
									widget._scanDefinition(definitions, def.GMTSourceDefinition);
						}
					}
					//#endregion
					//#region ConditionGroup
					else
					if(condition instanceof Conditions.ConditionGroup)
					{
						_.each
						(	condition.Conditions,
							function(subCondition)
							{
								widget._scanCondition(definitions, subCondition);
							}
						);
					}
					//#endregion
				}
			},
			//#endregion
			//#region _scanPrompt
			_scanPrompt:			function(definitions, prompts)
			{
				let widget		= <Widget>this;

				if(prompts)
				{
					_.each
					(	prompts.List,
						function(prompt)
						{
							if(prompt instanceof Prompts.DynamicPrompt)
							{
								widget._scanDefinition(definitions, prompt.Definition);
							}
							else
							if(prompt instanceof Prompts.MarkedPromptComposite)
							{
								_.each
								(	prompt.Fragments,
									function(fragment)
									{
										if(fragment instanceof Fragments.DefinitionFragment)
										{
											widget._scanDefinition(definitions, fragment.Definition);
										}
									}
								);
							}
						}
					);
				}
			},
			//#endregion
			//#region _scanDefinition
			_scanDefinition:			function(definitions, definition)
			{
				let widget		= <Widget>this;

				if(definition)
				{
					let application	= widget.application;
					let key			= definition.toLowerCase();

					if(key in application.Definitions)
					{
						let define	= application.Definitions[key];

						if(define instanceof Definitions.Alternation)
						{
							if(define.VariableName)
							{
								if(!definitions.includes(define.VariableName))
									definitions.push(define.VariableName);
							}
						}
						else
						if(define instanceof Definitions.DefinitionList)
						{
							_.each
							(	define.Definitions,
								function(name)
								{
									if(!definitions.includes(name))
										definitions.push(name);
								}
							);
						}
						else
						if
						(	!(
								define instanceof Definitions.Synthesized	||
								define instanceof Definitions.Constant		||
								define instanceof Definitions.PromptBuilder
							)
						||	( (define instanceof Definitions.Variable || define instanceof Definitions.Parameter) && define.RetrieveFrom !== 'Internal')
						)
						{
							if(!definitions.includes(definition))
								definitions.push(definition);
						}
					}
				}
			},
			//#endregion
			//#region _loadDefinitions
			_loadDefinitions:			function(application)
			{
				let widget	= <Widget>this;
				let updated	= false;

				if(application)
				{
					$.each
					(	application.Definitions,
						function(key, definition)
						{
							if(!(definition.Name in widget.profile)  && !(definition instanceof Definitions.Alternation))
							{
								widget.profile[definition.Name] = null;
								updated	= true;
							}
						}
					);
				}

				if(updated)
					widget._updateStash();
			},
			//#endregion
			//#region _onUserProfileChange
			_onUserProfileChange:			function(key, value, container)
			{
				let widget	= <Widget>this;
				container.closest('tr').removeClass('errorInRow').find('img').remove();

				widget.profile[key] = value;
				widget._updateStash();
				widget._executeFilter();

			},
			//#endregion
			//#region _refresh
			_refresh:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				if(!widget.application || !widget.module || !widget.assembly)
				{
					element.children('.button-bar').hide();
					element.children('.contents').empty();

					widget._enableFilter(false);
				}
				else
				{
					let application	= widget.application;
					let module		= widget.module.modulePane('getValue');
					let target		= widget.assembly;

					widget._enableFilter(true);

					//#region determine the subset of the profile to display
					let keys			= widget._scan(module, target);
					let activeProfile	= <StringDictionary<string>>{};

					keys
					.sort
					(	function(a, b)
						{
					return	(	a.startsWith(Definitions.questionPrefix) && !b.startsWith(Definitions.questionPrefix)
								?	-1
								:
								(	!a.startsWith(Definitions.questionPrefix) && b.startsWith(Definitions.questionPrefix)
									?	1
									:	a.toLowerCase().localeCompare(b.toLowerCase())
								)
							);
						}
					)
					.forEach(function(key) { activeProfile[key] = widget.profile[key]; });
					//#endregion
					//#region form
					let form: UI.Form.UIForm =
					{
						labelWidth:			0,
						columnWidth:		150,
						errorIndicator:		'row',
						className:			'stripe',
						rows:
						[
							{
								columns:
								[
									UI.Field.collection
									(	activeProfile,
										{
											numberColumns:	2,
											stripe:			true,
											//#region add
											allowAdd:		!application,
											beforeAdd:		function(callback)
											{
												Dialogs.form
												(
													{
														title:		'Add to profile',
														form:
														{
															columnWidth:		400,
															rows:
															[
																//#region Name
																{
																	label:			'Definition Name',
																	columns:
																	[
																		UI.Field.text
																		(	String.empty,
																			{
																				name:			'definitionName',
																				required:		true,
																				placeholder:	'Definition Name',
																				validator:		function(control)
																				{
																					if(control.val() in widget.profile)
																						return 'Definition value already set';
																					else
																						return null;
																				}
																			}
																		)
																	]
																}
																//#endregion
															]
														},
														onOK:		function(thisForm)
														{
															let name	= thisForm.find('[name=definitionName]').val();

															widget.profile[name] = null;
															callback(thisForm.find('[name=definitionName]').val(), null);
														}
													}
												);
											},
											onAdd:			widget._updateStash.bind(widget),
											//#endregion
											//#region del
											allowDel:		!application,
											onDel:		function(row)
											{
												delete widget.profile[row.find('span.field').text()];
												widget._updateStash();
											},
											//#endregion
											//#region row
											populate:		function(key)
											{
												let columns		= [ $('<span>').text(key) ];
												let definition	= application ? application.Definitions[key.toLowerCase()] : null;
												let fieldName = key.replacePunctuation('').removeWhitespace();

												//#region needsDefinitionList
												if(widget._needsGMTList(definition))
												{
													columns.push
													(	UI.Field.select
														(	widget.profile[key],
															{
																name:			fieldName,
																required:		false,
																nullChoice:		String.empty,
																values:			Definitions.gmtTimeShift,
																change:			function() { widget._onUserProfileChange(key, $(this).val(), $(this)); }
															}
														)
													);
												}
												//#endregion
												//#region variable
												else if(definition instanceof Definitions.Variable)
												{
													columns.push
													(	UI.Field.select
														(	widget.profile[key],
															{
																name:			fieldName,
																required:		false,
																nullChoice:		String.empty,
																values:			definition.ValueOptions,
																change:			function() { widget._onUserProfileChange(key, $(this).val(), $(this)); }
															}
														)
													);
												}
												//#endregion
												//#region schedule
												else
												if(definition instanceof Definitions.Schedule)
												{
													columns.push
													(	UI.Field.select
														(	widget.profile[key],
															{
																name:			fieldName,
																required:		false,
																nullChoice:		String.empty,
																values:			{ true: 'Active', false: 'Inactive' },
																change:			function() { widget._onUserProfileChange(key, $(this).val(), $(this)); }
															}
														)
													);
												}
												//#endregion
												//#region parameter (default)
												else
												{
													columns.push
													(
														UI.Field.text
														(	widget.profile[key],
															{
																name:			fieldName,
																required:		false,
																change:			function() { widget._onUserProfileChange(key, $(this).val(), $(this)); }
															}
														)
													);
												}
												//#endregion

										return	{
													columns:	columns
												}
											}
											//#endregion
										}
									)
								]
							}
						]
					};
					//#endregion
					element.children('.button-bar').show();
					element.find('.contents').empty().append( UI.Form.create(form) );
				}
			},
			//#endregion
			//#region override(satellite) pageCreated
			pageCreated:				function(pageState)
			{
				let widget	= <Widget>this;

				widget._super(pageState);

				if(pageState.widgetName === 'applicationPage')
				{
					interface ModuleState
					{
						active:		boolean;
						loading:	boolean;
						pane:		JQuery;
						assembly:	JQuery;
					}

					let	moduleState		= <StringDictionary<ModuleState>>{};
					let pageIsActive	= false;

					pageState
					//#region on PAGE:activated
					.on
					(	'PAGE:activated',
						function()
						{
							widget._clearFilter();

							pageIsActive		= true;
							widget.application	= pageState.application;
							widget.module		= _.get(_.find(moduleState, { active: true }), 'pane')		as JQuery;
							widget.assembly		= _.get(_.find(moduleState, { active: true }), 'assembly')	as JQuery;

							widget._loadDefinitions(widget.application);

							widget._refresh();
						}
					)
					//#endregion
					//#region on PAGE:setApplication
					.on
					(	'PAGE:setApplication',
						function()
						{
							widget._loadDefinitions(pageState.application);

							if(pageIsActive)
							{
								widget._clearFilter();
								widget._refresh();
							}
						}
					)
					//#endregion
					//#region on PAGE:deactivated
					.on
					(	'PAGE:deactivated',
						function()
						{
							if(pageIsActive)
							{
								widget._clearFilter();
								widget.application	= null;
								widget.module		= null;
								widget.assembly		= null;
								widget._refresh();
							}

							pageIsActive	= false;
						}
					)
					//#endregion
					//#region on MODULE:loading
					.on
					(	'MODULE:loading',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(moduleID in moduleState)
							{
								moduleState[moduleID].loading	= true;
								moduleState[moduleID].assembly	= null;
							}
							else
								moduleState[moduleID]			= { loading: true, active: false, assembly: null, pane: pane };

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget._clearFilter();
								widget.module	= null;
								widget.assembly	= null;
								widget._refresh();
							}
						}
					)
					//#endregion
					//#region on MODULE:loaded
					.on
					(	'MODULE:loaded',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(moduleID in moduleState)
								moduleState[moduleID].loading	= false;
							else
								moduleState[moduleID]			= { loading: false, active: false, assembly: null, pane: pane };

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget._clearFilter();
								widget.module	= pane;
								widget.assembly	= moduleState[moduleID].assembly;
								widget._executeFilter();
								widget._refresh();
							}
						}
					)
					//#endregion
					//#region on MODULE:activated
					.on
					(	'MODULE:activated',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(moduleID in moduleState)
								moduleState[moduleID].active	= true;
							else
								moduleState[moduleID]			= { loading: true, active: true, assembly: null, pane: pane };

							if(pageIsActive && !moduleState[moduleID].loading)
							{
								widget._clearFilter();
								widget.module	= pane;
								widget.assembly	= moduleState[moduleID].assembly;
								widget._executeFilter();
								widget._refresh();
							}
						}
					)
					//#endregion
					//#region on MODULE:deactivated MODULE:closed
					.on
					(	'MODULE:deactivated MODULE:closed',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(!(moduleID in moduleState))
								moduleState[moduleID]			= { loading: true, active: false, assembly: null, pane: pane };

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget._clearFilter();
								widget.module	= null;
								widget.assembly	= null;
								widget._refresh();
							}

							moduleState[moduleID].active	= false;
						}
					)
					//#endregion
					//#region on ASSEMBLY:activated
					.on
					(	'ASSEMBLY:activated',
						function(pane)
						{
							let module		= pane.closest('.modulePane');
							let moduleID	= +(module.attr('key'));

							moduleState[moduleID].assembly	= pane.hasClass('componentAssembly') ? pane : null;

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget._clearFilter();
								widget.assembly	= moduleState[moduleID].assembly;
								widget._executeFilter();
								widget._refresh();
							}
						}
					)
					//#endregion
					//#region on ASSEMBLY:deactivated
					.on
					(	'ASSEMBLY:deactivated',
						function(pane)
						{
							let module		= pane.closest('.modulePane');
							let moduleID	= +(module.attr('key'));

							moduleState[moduleID].assembly	= null;

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget._clearFilter();
								widget.assembly	= null;
								widget._refresh();
							}
						}
					)
					//#endregion
					//#region on DEFINITION:updated DEFINITION:removed CONDITION:updated PROMPT:updated
					.on
					(	'DEFINITION:updated DEFINITION:removed DEFINITION:used CONDITION:updated PROMPT:updated',
						function()
						{
							if(pageIsActive)
								widget._refresh();
						}
					)
					//#endregion
					//#region on PAGE:testing
					.on
					(	'PAGE:testing',
						function(testing)
						{
							if(pageIsActive)
							{
								widget._enableFilter(!testing);
							}
						}
					)
					//#endregion
					//#region on PAGE:closed
					.on
					(	'PAGE:closed',
						function()
						{
							if(pageIsActive)
							{
								widget._clearFilter();
								widget.application	= null;
								widget.module		= null;
								widget.assembly		= null;
								widget._refresh();
							}

							pageState.destroy();
						}
					);
					//#endregion
				}
			},
			//#endregion
			//#region val
			val:						function()
			{
				let widget		= this;
				let element		= widget.element;

				if(arguments.length > 0)
				{
					widget.profile	= arguments[0];
					widget._updateStash();
					widget._refresh();
					return element;
				}
				else
				{
					return widget.profile;
				}
			},
			//#endregion
			//#region _needsGMTList
			/**
				Returns true if the definition is found in the GMTSoruceDefinition field of a schedule.
			*/
			_needsGMTList:	function(definition: Definitions.Definition): boolean
			{
				let widget		= <Widget>this;
				if ((definition instanceof Definitions.Variable) ||	// optimization
					(definition instanceof Definitions.Parameter))
				{
					let resultDef = _.find(widget.application.Definitions, (def) => {
						if (def instanceof Definitions.Schedule)
							if (def.GMTSourceDefinition === definition.Name)
								return true;
						return false;
					});
					return !_.isNil(resultDef);
				}
				return false;
			},
			//#endregion
			//#region reportError
			reportError:	function(filterName: string, errorMessage: string)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let input = element.find(`[name=${filterName.replacePunctuation('').removeWhitespace()}]`);
				if (input.length)
				{
					let tr = input.closest('tr');
					if (!tr.hasClass('errorInRow'))
					{
						// only the first error supplied is reported.
						tr.addClass('errorInRow');
						input.parent().append(
							$('<img>').prop('title', errorMessage).prop('src', 'Images/Errors/warning.png'));
					}
				}
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	profileSheet: JQueryUI.Widget;
}

interface JQuery
{
	profileSheet(...args: any[]):		any;
}
