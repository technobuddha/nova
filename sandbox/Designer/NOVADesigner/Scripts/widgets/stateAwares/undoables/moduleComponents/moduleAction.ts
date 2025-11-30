namespace Widget.ModuleAction
{
	import Value = ModuleComponents.ModuleAction;

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		_configureAction():			void;

		setValue(value: Value):		JQueryPromise<void>;
		getValue():					Value;
	}

	//#region _callResult
	let _callResult			=
	{
		'CORRECT_PERSON':		'CORRECT_PERSON',
		'INBOUND':				'INBOUND',
		'MSG_HUMAN':			'MSG_HUMAN',
		'MSG_MACHINE':			'MSG_MACHINE',
		'MSG_DECLINED':			'MSG_DECLINED',
		'WRONG_NUMBER':			'WRONG_NUMBER',
		'NO_CONTINUE':			'NO_CONTINUE',
		'DONT_CALL':			'DONT_CALL'
	};
	//#endregion _callResult

	$.widget
	(	'eliza.moduleAction',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				let application		= widget.pageState.application;
				let module			= (_.isFunction(options.module) ? options.module() : options.module) as Modules.Module;

				let languages	= <StringDictionary<string>>{};
				_.each
				(	widget.pageState.application.Languages,
					function(code)
					{
						languages[code]	= Languages.get(code).Name;
					}
				);

				element
				.attr('type', 'moduleAction')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div class="details">')
							.append
							(	$('<div name="actionType">')
								.dropdown
								(
									$.extend
									(	widget._passthroughOptions(),
										{
											choices:		() =>
											{
												let	actions			= <StringDictionary<string>>{};

												if(application instanceof Applications.SmsApplication)																	actions['Delay']				= 'Delay';
																																										actions['EndCall']				= 'End Outreach';
												if(options.inLoop || element.closest('.moduleComponent[type=loopBlock').length !== 0)									actions['ExitLoop']				= 'Exit Loop';
																																										actions['ExitModule']			= 'Exit Module';
												if(application instanceof Applications.SpeechApplication && (module instanceof Modules.InboundModule))					actions['GetUsersByMrn']		= 'Get Users by MRN';
												if(application instanceof Applications.SpeechApplication && (module instanceof Modules.InboundModule))					actions['GetUsersByPhone']		= 'Get Users by Phone';
												if(application instanceof Applications.SpeechApplication && (module instanceof Modules.InboundModule))					actions['ResetUser']			= 'Reset User';
												if(application instanceof Applications.SpeechApplication || application instanceof Applications.SmsApplication)			actions['SetDefinition']		= 'Set';
												if(application instanceof Applications.SpeechApplication)																actions['SetCallResult']		= 'Set Call Result';
												if(application instanceof Applications.SpeechApplication && (module instanceof Modules.InboundModule))					actions['SetNextInboundUser']	= 'Set Next Inbound User';
												if(application instanceof Applications.SpeechApplication || application instanceof Applications.SmsApplication)			actions['SetLanguage']			= 'Set Language To';
												if(application instanceof Applications.SpeechApplication)																actions['StarTransfer']			= 'Star Transfer';
												return actions;
											},
											required:		false,
											title:			'Action',
											placeholder:	'Action'
										}
									)
								).on('update', () => widget._configureAction()),
								$('<div name="time">')
								.inputEditor
								(	$.extend
									(	widget._passthroughOptions(),
										{
											required:		false,
											title:			'Time',
											placeholder:	'Time',
											type:			'interval.long'
										}
									)
								),
								$('<div name="actionDefinition">')
								.definition
								(	$.extend
									(	widget._passthroughOptions(),
										{
											required:		false,
										}
									)
								).on('update', () => widget._configureAction()),
								$('<div name="operator">')
								.dropdown
								(
									$.extend
									(	widget._passthroughOptions(),
										{
											choices:
											{
												'TO':				'TO',
												'APPEND_WITH':		'APPEND WITH',
												'PREPEND_WITH':		'PREPEND WITH'
											},
											required:		false,
											title:			'Operator',
											placeholder:	'Operator'
										}
									)
								).val('TO'),
								$('<div name="actionValue">')
								.promptList
								(	$.extend
									(	widget._passthroughOptions(),
										{
											required:		true,
											title:			'Value',
											synthesized:	false,
											schedule:		false
										}
									)
								),
								$('<div name="callResult">')
								.dropdown
								(	$.extend
									(	widget._passthroughOptions(),
										{
											choices:		_callResult,
											required:		false,
											title:			'Call Result',
											placeholder:	'Call Result'
										}
									)
								),
								$('<div name="language">')
								.dropdown
								(	$.extend
									(	widget._passthroughOptions(),
										{
											choices:		languages,
											required:		false,
											title:			'Language',
											placeholder:	'Language'
										}
									)
								),
								$('<div class="action" name="andExitModule">')
								.text('And Exit Module'),
								$('<div name="target">')
								.dropdown
								(	$.extend
									(	widget._passthroughOptions(),
										{
											choices:		(application instanceof Applications.SpeechApplication)
															? _.extend({ 0: 'OFF'}, _.fromPairs(_.map(application.Modules, (m) => [ m.Reference, `ENABLE ${m.Name}` ])))
															: null,
											required:		false,
											title:			'Module',
											placeholder:	'Module'
										}
									)
								)
							)
						)
					)
				)
				;
			},
			//#endregion
			//#region _configureAction
			_configureAction:			function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let content			= widget._content();
				let details			= content.children('.details');
				let actionType		= details.children('[name=actionType]').dropdown('getValue');
				let needsTime		= actionType === 'Delay';
				let needsDefinition	= actionType === 'GetUsersByMrn' || actionType === 'GetUsersByPhone' || actionType === 'SetDefinition';
				let needsValue		= actionType === 'SetDefinition';
				let needsCallResult	= actionType === 'SetCallResult';
				let needsLanguage	= actionType === 'SetLanguage';
				let needsOperator	= actionType === 'SetDefinition';
				let needsTarget		= actionType === 'StarTransfer';
				let voptions		=
				{
					required:			needsValue,
					dynamicContent:		true,
					choices:			null,
					staticPlaceholder:	'Value',
					markable:			false,
					promptBuilder:		true
				};
				let ochoices		=
				{
					'TO':				'TO',
				}

				options.prompts	= false;

				if(needsValue)
				{
					let key			= details.children('[name=actionDefinition]').definition('getValue').toLowerCase();
					let definition	= widget.pageState.application.Definitions[key];

					if(definition)
					{
						if(definition instanceof Definitions.Variable)
						{
							voptions.dynamicContent		= false;
							voptions.choices			= definition.ValueOptions;
						}
						else
						if(definition instanceof Definitions.PromptBuilder)
						{
							voptions.markable			= true;
							ochoices['APPEND_WITH']		= 'APPEND WITH';
							ochoices['PREPEND_WITH']	= 'PREPEND WITH';
							options.prompts				= true;
							voptions.promptBuilder		= false;
						}
					}
				}

				let doptions		=
				{
					alternation:	false,
					constant:		!needsValue,
					definitionList:	false,
					question:		!needsValue,
					promptBuilder:	needsValue,
					schedule:		false,
					user:			!needsValue,
					system:			!needsValue,
					required:		needsDefinition
				};

				element.attr('actionType', actionType);

				details.children('[name=actionType]').dropdown('option', 'required', true);
				details.children('[name=time]').inputEditor('option', 'readonly', needsTime);
				details.children('[name=actionDefinition]').definition('option', doptions)
				details.children('[name=operator]').dropdown('option', 'choices', ochoices);
				details.children('[name=actionValue]').promptList('option', voptions).toggleClass('unused', !needsValue);
				details.children('[name=callResult]').dropdown('option', 'required', needsCallResult);
				details.children('[name=language]').dropdown('option', 'required', needsLanguage);
				details.children('[name=target]').dropdown('option', 'required', needsTarget);

				widget.validate();
			},
			//#endregion
			//#region overrode(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let details	= widget._content().children('.details');

				widget._super(readonly);

				details.children('[name=actionType]').dropdown('option', 'readonly', readonly);
				details.children('[name=time]').inputEditor('option', 'readonly', readonly);
				details.children('[name=actionDefinition]').definition('option', 'readonly', readonly);
				details.children('[name=operator]').dropdown('option', 'readonly', readonly);
				details.children('[name=actionValue]').promptList('option', 'readonly', readonly);
				details.children('[name=callResult]').dropdown('option', 'readonly', readonly);
				details.children('[name=language]').dropdown('option', 'readonly', readonly);
				details.children('[name=target]').dropdown('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(undoable) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let details	= widget._content().children('.details');

				details.children('[name=actionType]').dropdown('validate');
				details.children('[name=time]').inputEditor('validate');
				details.children('[name=actionDefinition]').definition('validate');
				details.children('[name=operator]').dropdown('validate');
				details.children('[name=actionValue]').promptList('validate');
				details.children('[name=callResult]').dropdown('validate');
				details.children('[name=language]').dropdown('validate');
				details.children('[name=target]').dropdown('validate');

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(moduleAction)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(moduleAction instanceof ModuleComponents.ModuleAction)
					{
						widget._super(moduleAction)
						.done
						(	function()
							{
								let details	= widget._content().children('.details');

								element
								.attr('actionType',			moduleAction.ActionType)
								;

								$.when
								(
									details.children('[name=actionType]').dropdown('setValue', moduleAction.ActionType),
									details.children('[name=actionDefinition]').definition('setValue', moduleAction.ActionDefinition),
									details.children('[name=operator]').dropdown('setValue', moduleAction.Operator),
									details.children('[name=callResult]').dropdown('setValue', moduleAction.CallResult),
									details.children('[name=language]').dropdown('setValue', moduleAction.Language),
									details.children('[name=actionValue]').promptList('setValue', moduleAction.ActionValue),
									details.children('[name=time]').inputEditor('setValue', moduleAction.Time),
									details.children('[name=target]').dropdown('setValue', _.isNil(moduleAction.Target) ? 0 : moduleAction.Target.Reference)
								)
								.done
								(	function()
									{
										widget._checkIsEditable(false, true);
										widget._configureAction();
										defer.resolve();
									}
								)
								.fail(defer.reject)
								;
							}
						)
						.fail(defer.reject)
						;
					}
					else
						throw new TypeError('setValue must be called with a ModuleAction object');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:							function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let application		= widget.pageState.application;
				let details			= widget._content().children('.details');
				let moduleAction	= new ModuleComponents.ModuleAction(widget._super());

				moduleAction.ActionType			= details.children('[name=actionType]').dropdown('getValue');
				moduleAction.ActionDefinition	= details.children('[name=actionDefinition]').definition('getValue');
				moduleAction.Operator			= details.children('[name=operator]').dropdown('getValue');
				moduleAction.CallResult			= details.children('[name=callResult]').dropdown('getValue');
				moduleAction.Language			= details.children('[name=language]').dropdown('getValue');
				moduleAction.ActionValue		= details.children('[name=actionValue]').promptList('getValue');
				moduleAction.Time				= details.children('[name=time]').inputEditor('getValue');

				let target						= Number.parseInt(details.children('[name=target]').dropdown('getValue'));
				if(target === 0 || !(application instanceof Applications.SpeechApplication))
					moduleAction.Target			= null;
				else
				{
					moduleAction.Target			= new ModuleReferences.ModuleReference(_.find(application.Modules, (m) => m.Reference === target));
				}

				if(moduleAction.ActionDefinition === String.empty)	moduleAction.ActionDefinition	= null;

				return moduleAction;
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	moduleAction(options?: Widget.ModuleAction.Options, element?: JQuery): Widget.ModuleAction.Widget;
}

interface JQuery
{
	moduleAction:
	{
		(...args: any[]): any;
	}
}


