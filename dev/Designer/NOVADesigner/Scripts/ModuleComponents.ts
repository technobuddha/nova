namespace ModuleComponents
{
	import Options		= Widget.ModuleComponent.Options;

	const	_base	= '<div>';
	//#region type LoopType
	export type LoopType			= 'CountBased'
									| 'TimeBased'
									;
	//#endregion
	//#region type ActionType
	export type ActionType			= 'UNKNOWN'
									| 'ExitModule'
									| 'ExitLoop'
									| 'EndCall'
									| 'GetUsersByPhone'
									| 'GetUsersByMrn'
									| 'SetCallResult'
									| 'SetNextInboundUser'
									| 'SetLanguage'
									| 'SetDefinition'
									| 'Delay'
									| 'Hold'
									| 'ResetUser'
									| 'StarTransfer'
									;
	//#endregion
	//#region ActionOperator
	export type ActionOperator		= 'UNKNOWN'
									| 'TO'
									| 'APPEND_WITH'
									| 'PREPEND_WITH'
									;
	//#endregion
	//#region type CallResult
	export type CallResult			= 'UNKNOWN'
									| 'CORRECT_PERSON'
									| 'INBOUND'
									| 'MSG_HUMAN'
									| 'MSG_MACHINE'
									| 'MSG_DECLINED'
									| 'WRONG_NUMBER'
									| 'NO_CONTINUE'
									| 'DONT_CALL'
									;
	//#endregion
	//#region type QuestionType
	export type QuestionType		= 'Normal'
									| 'OpenEnded'
									| 'Hold'
									;
	//#endregion
	//#region type VerificationType
	export type VerificationType	= 'UNKNOWN'
									| 'DATEOFBIRTH'
									| 'YEAR'
									| 'ZIPCODE'
									| 'NUMBER'
									;
	//#endregion
	//#region type TransferType
	export type TransferType		= 'TRANSFER'
									| 'TRANSFER_WHISPER'
									| 'TRANSFER_INTERACTIVE'
									| 'TRANSFER_LIVEAGENT'
									;
	//#endregion

	//#region class ModuleComponent
	export class ModuleComponent implements Definitions.DefinitionNameHost
	{
		//#region constructor
		constructor(object?: any)
		{
			this.ID						= _.defaultTo(object && object.ID,									Guid.newGuid());
			this.Locked					= _.defaultTo(object && object.Locked,								false);
		}
		//#endregion

		public		$type:				string;
		public		ID:					string;
		public		Locked:				boolean;

		//#region serialize
		public		serialize(): any
		{
			let	serial	= $.extend( { $type: this.$type }, this);
			return serial;
		}
		//#endregion
		//#region widget
		public		widget(options: Options): JQuery
		{
			return null;
		}
		//#endregion
		//#region unbind
		public		unbind(): void
		{
		}
		//#endregion
		//#region allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return false;
		}
		//#endregion
		//#region legend
		public		legend():			string
		{
			return null;
		}
		//#endregion
		//#region componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: any): Widget.ComponentInserter.MenuItem
		{
			return null;
		}
		//#endregion
		//#region branchInserterMenu
		public		branchInserterMenu(moduleType: string, mcOptions: any, enabled: boolean = true): Widget.ComponentInserter.MenuItem
		{
			return null;
		}
		//#endregion
		//#region insertInto
		public		insertInto(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
		}
		//#endregion
		//#region removeFrom
		public		removeFrom(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return [];
		}
		//#endregion
		//#region scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			return {};
		}
		//#endregion
		//#region replaceModuleReferences
		public		replaceModuleReferences(replace: NumberDictionary<number>): void
		{
		}
		//#endregion
		//#region translate
		public		translate(lang: string, application: Applications.Application): void
		{
		}
		//#endregion
		//#region renameDefinition
		/**
		Subclasses that hold Definition names will rename if they match to OriginalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			return false;
		}
		//#endregion
		//#region newID
		public		newID(): void
		{
			this.ID	= Guid.newGuid();
		}
		//#endregion
		//#region visitComponents
		public		*visitComponents(): Iterable<ModuleComponents.ModuleComponent>
		{
			yield deserialize(this);
		}
		//#endregion
	}
	//#endregion
	//#region class ConditionBlock
	export class ConditionBlock extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= ConditionBlock.$type;
			this.Condition				= _.defaultTo(object && object.Condition,			new Conditions.ConditionExpression());
			this.ConditionContents		= _.defaultTo(object && object.ConditionContents,	new Array<ModuleComponent>());

			this.Condition				= Conditions.deserialize(this.Condition);
			this.ConditionContents		= _.map(this.ConditionContents, (component) => deserialize(component));
		}
		//#endregion

		public		Condition:				Conditions.Condition;
		public		ConditionContents:		Array<ModuleComponents.ModuleComponent>;

		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();
			serial.Condition	= this.Condition ? this.Condition.serialize() : null;	// selectConditionBlock always has a null condition
			_.each(this.ConditionContents, (moduleComponent, index) => serial.ConditionContents[index] = moduleComponent.serialize());
			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).conditionBlock(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) unbind
		public		unbind(): void
		{
			_.each(this.ConditionContents, (c) => c.unbind());
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof ModuleCase
						||	parent instanceof Otherwise
						)
						&&
							_.every(this.ConditionContents, (c) => c.allowedIn(module, this))
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Condition';
		}
		//#endregion
		//#region override(ModuleComponent) insertInto
		public		insertInto(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			_.each
			(	this.ConditionContents,
				(component) => component.insertInto(module, pageState, lang)
			);
		}
		//#endregion
		//#region override(ModuleComponent) removeFrom
		public		removeFrom(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			_.each
			(	this.ConditionContents,
				(component) => component.removeFrom(module, pageState, lang)
			);
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Condition',
				hotKey:		'C',
				visible:	[ 'FlowModule', 'InboundModule', 'EndOfCampaignMessage', 'OutboundModule', 'AnsweringMachine', 'SpeechModule', 'SmsModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:	$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			}
		}
		//#endregion
		//#region override(ModuleComponent) branchInserterMenu
		public		branchInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options, enabled = true): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'When',
				hotKey:		'W',
				visible:	true,
				enabled:	true,
				components:	[ this ],
				preview:	$('<div>').branchComponentInserter($.extend( { id: 'B' + this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			}
		}
		//#endregion
		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			let d = _.flatten(_.map(this.ConditionContents, (c) => c.scanDefinitions()));
			if (this.Condition)
				d = _.concat(d, this.Condition.scanDefinitions());
			return _.uniq(d);
		}
		//#endregion
		//#region override(ModuleComponent) scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			return _.reduce(_.map(this.ConditionContents, (c) => c.scanLabels()), _.assign);
		}
		//#endregion
		//#region override(ModuleComponent) replaceModuleReferences
		public		replaceModuleReferences(replace: NumberDictionary<number>): void
		{
			_.each(this.ConditionContents, (c) => c.replaceModuleReferences(replace));
		}
		//#endregion
		//#region override(ModuleComponent) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			if (this.Condition)
				this.Condition.translate(lang, application);
			_.each(this.ConditionContents, (c) => c.translate(lang, application));
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			if (this.Condition && this.Condition.renameDefinition(originalName, newName))
				changed = true;
			for (let i = 0; i < this.ConditionContents.length; i++)
				if (this.ConditionContents[i].renameDefinition(originalName, newName))
					changed = true;
			return changed;
		}
		//#endregion
		//#region override(ModuleComponent) newID
		public		newID(): void
		{
			_.each(this.ConditionContents, (c) => c.newID());
			super.newID();
		}
		//#endregion
		//#region override(ModuleComponent) visitComponents
		public		*visitComponents(): Iterable<ModuleComponents.ModuleComponent>
		{
			yield this;
			for(var c of this.ConditionContents)
				yield* deserialize(c).visitComponents();
		}
		//#endregion

		static		$type:					string			= 'ConditionBlock';
	}
	//#endregion
	//#region class GoTo
	export class GoTo extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= GoTo.$type;
			this.Target					= _.defaultTo(object && object.Target,	null);

			this.Target					= ModuleReferences.deserialize(this.Target);
		}
		//#endregion

		public		Target:				ModuleReferences.ModuleReference;

		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();
			if(this.Target)
				serial.Target	= $.extend(this.Target.serialize(), { $type: 'ModuleReference<Module>' });
			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).goto(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'GoTo';
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'GoTo',
				hotKey:		'G',
				visible:	[ 'FlowModule', 'InboundModule', 'EndOfCampaignMessage', 'OutboundModule', 'AnsweringMachine', 'SpeechModule', 'SmsModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:	$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			}
		}
		//#endregion
		//#region override(ModuleComponent) replaceModuleReferences
		public		replaceModuleReferences(replace: NumberDictionary<number>): void
		{
			if(this.Target && this.Target.Reference in replace)
				this.Target.Reference	= replace[this.Target.Reference];
		}
		//#endregion

		static		$type:					string			= 'GoTo';
	}
	//#endregion
	//#region class LoopBlock
	export class LoopBlock extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= LoopBlock.$type;
			this.LoopType				= _.defaultTo(object && object.LoopType,		<LoopType>'CountBased');
			this.LoopTime				= _.defaultTo(object && object.LoopTime,		null);
			this.LoopCount				= _.defaultTo(object && object.LoopCount,		1);
			this.LoopContents			= _.defaultTo(object && object.LoopContents,	new Array<ModuleComponent>());

			this.LoopContents			= _.map(this.LoopContents, (component) => deserialize(component));
		}
		//#endregion

		public		LoopType:				LoopType;
		public		LoopTime:				string;
		public		LoopCount:				number;
		public		LoopContents:			Array<ModuleComponent>;

		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();
			_.each(this.LoopContents, (moduleComponent, index) => serial.LoopContents[index] = moduleComponent.serialize());
			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).loopBlock(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) unbind
		public		unbind(): void
		{
			_.each(this.LoopContents, (c) => c.unbind());
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
						&&
							_.every(this.LoopContents, (c) => c.allowedIn(module, this))

					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Loop';
		}
		//#endregion
		//#region override(ModuleComponent) insertInto
		public		insertInto(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			_.each
			(	this.LoopContents,
				(component) => component.insertInto(module, pageState, lang)
			);
		}
		//#endregion
		//#region override(ModuleComponent) removeFrom
		public		removeFrom(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			_.each
			(	this.LoopContents,
				(component) => component.removeFrom(module, pageState, lang)
			);
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Loop',
				hotKey:		'L',
				visible:	[ 'FlowModule', 'InboundModule', 'EndOfCampaignMessage', 'OutboundModule', 'AnsweringMachine', 'SpeechModule', 'SmsModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			}
		}
		//#endregion
		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return _.uniq(_.flatten(_.map(this.LoopContents, (c) => c.scanDefinitions())));
		}
		//#endregion
		//#region override(ModuleComponent) scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			return _.reduce(_.map(this.LoopContents, (c) => c.scanLabels()), _.assign);;
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			for (let i = 0; i < this.LoopContents.length; i++)
				if (this.LoopContents[i].renameDefinition(originalName, newName))
					changed;
			return changed;
		}
		//#endregion
		//#region override(ModuleComponent) replaceModuleReferences
		public		replaceModuleReferences(replace: NumberDictionary<number>): void
		{
			_.each(this.LoopContents, (c) => c.replaceModuleReferences(replace));
		}
		//#endregion
		//#region override(ModuleComponent) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			_.each(this.LoopContents, (c) => c.translate(lang, application));
		}
		//#endregion
		//#region override(ModuleComponent) newID
		public		newID(): void
		{
			_.each(this.LoopContents, (c) => c.newID());
			super.newID();
		}
		//#endregion
		//#region override(ModuleComponent) visitComponents
		public		*visitComponents(): Iterable<ModuleComponents.ModuleComponent>
		{
			yield this;
			for(var c of this.LoopContents)
				yield* deserialize(c).visitComponents();
		}
		//#endregion

		static		$type:								string			= 'LoopBlock';
	}
	//#endregion
	//#region class ModuleAction
	export class ModuleAction extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= ModuleAction.$type;
			this.ActionType				= _.defaultTo(object && object.ActionType,			null);
			this.ActionDefinition		= _.defaultTo(object && object.ActionDefinition,	null)
			this.CallResult				= _.defaultTo(object && object.CallResult,			null);
			this.Language				= _.defaultTo(object && object.Language,			null);
			this.ActionValue			= _.defaultTo(object && object.ActionValue,			new PromptLists.PromptList());
			this.Time					= _.defaultTo(object && object.Time,				null);
			this.Operator				= _.defaultTo(object && object.Operator,			'TO' as ActionOperator);
			this.Target					= _.defaultTo(object && object.Target,				null);

			if(this.ActionType === 'UNKNOWN')		this.ActionType = null;
			if(this.CallResult === 'UNKNOWN')		this.CallResult = null;
			if(this.Operator === 'UNKNOWN')			this.Operator	= null;

			this.ActionValue			= PromptLists.deserialize(this.ActionValue);
		}
		//#endregion

		public		ActionType:				ActionType;
		public		ActionDefinition:		string;
		public		CallResult:				CallResult;
		public		Language:				string;
		public		ActionValue:			PromptLists.PromptList;
		public		Time:					string;
		public		Operator:				ActionOperator;
		public		Target:					ModuleReferences.ModuleReference;

		//#region override(ModuleComponent) serialize
		public		serialize(): ModuleAction
		{
			let serial = $.extend( { $type: this.$type }, this) as ModuleAction;
			serial.ActionValue	= this.ActionValue.serialize();

			if(serial.ActionType	=== null)	serial.ActionType	= 'UNKNOWN';
			if(serial.CallResult	=== null)	serial.CallResult	= 'UNKNOWN';
			if(serial.Operator		=== null)	serial.Operator		= 'UNKNOWN';
			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).moduleAction(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Action';
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Action',
				hotKey:		'A',
				visible:	[ 'FlowModule', 'InboundModule', 'EndOfCampaignMessage', 'OutboundModule', 'AnsweringMachine', 'SpeechModule', 'SmsModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:	$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion
		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			if(this.ActionType === 'GetUsersByMrn' || this.ActionType === 'GetUsersByPhone')
				return [ this.ActionDefinition.toLowerCase() ];
			else
			if(this.ActionType === 'SetDefinition')
				return _.uniq(_.concat(_.defaultTo(this.ActionDefinition, String.empty).toLowerCase(), this.ActionValue.scanDefinitions()));
			else
				return [];
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			if (this.ActionDefinition === originalName)
			{
				this.ActionDefinition = newName;
				changed = true;
			}
			if (this.ActionValue && this.ActionValue.renameDefinition(originalName, newName))
				changed = true;
			return changed;
		}
		//#endregion
		//#region override(ModuleComponent) replaceModuleReferences
		public		replaceModuleReferences(replace: NumberDictionary<number>): void
		{
			if(this.Target && this.Target.Reference in replace)
				this.Target.Reference	= replace[this.Target.Reference];
		}
		//#endregion

		static		$type:					string			= 'ModuleAction';
	}
	//#endregion
	//#region class ModuleCase
	export class ModuleCase extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= ModuleCase.$type;
			this.When					= _.defaultTo(object && object.When,		new Array<ConditionBlock>());
			this.Otherwise				= _.defaultTo(object && object.Otherwise,	null);


			this.When					= _.map(this.When, (component) => (deserialize(component) as ConditionBlock));

			if(this.Otherwise)
				this.Otherwise			= _.map(this.Otherwise, (component) => deserialize(component));	_.isNil(object && object.Otherwise)
		}
		//#endregion

		public		When:					Array<ConditionBlock>;
		public		Otherwise:				Array<ModuleComponent>;

		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();

			_.each(this.When , (conditionBlock, index) => serial.When[index] = conditionBlock.serialize());
			if(this.Otherwise)
				_.each(this.Otherwise, (moduleComponent, index) => serial.Otherwise[index] = moduleComponent.serialize());
			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options):	JQuery
		{
			return $(_base).moduleCase(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) unbind
		public		unbind(): void
		{
			_.each(this.When, (c) => c.unbind());
			_.each(this.Otherwise, (c) => c.unbind());
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
						&&
							_.every(this.When, (c) => c.allowedIn(module, this))
						&&
						(	_.isNil(this.Otherwise)
						||	_.every(this.Otherwise, (c) => c.allowedIn(module, new Otherwise(this.Otherwise)))
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Case';
		}
		//#endregion
		//#region override(ModuleComponent) insertInto
		public		insertInto(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			_.each(this.When, (condition) => condition.insertInto(module, pageState, lang) );

			if(this.Otherwise)
				_.each(this.Otherwise, (component) => component.insertInto(module, pageState, lang) );
		}
		//#endregion
		//#region override(ModuleComponent) removeFrom
		public		removeFrom(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			_.each(this.When, (condition) => condition.removeFrom(module, pageState, lang) );

			if(this.Otherwise)
				_.each(this.Otherwise, (component) => component.removeFrom(module, pageState, lang) );
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Case',
				hotKey:		'E',
				visible:	false,
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion
		//#region override(ModuleComponent) newID
		public		newID(): void
		{
			_.each(this.When, (c) => c.newID());
			_.each(this.Otherwise, (c) => c.newID());
			super.newID();
		}
		//#endregion
		//#region initConditions
		/**
		 * For subclasses to be notified when to auto prepare conditions of its child elements.
		 */
		public initCondition(): void
		{

		}
		//#endregion
		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return _.uniq(_.flatten(_.concat(_.map(this.When, (w) => w.scanDefinitions()), _.map(this.Otherwise, (c) => c.scanDefinitions()))));
		}
		//#endregion
		//#region override(ModuleComponent) scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			return _.reduce(_.concat(_.map(this.When, (c) => c.scanLabels()), _.map(this.Otherwise, (c) => c.scanLabels())), _.assign);;
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			for (let i = 0; i < this.When.length; i++)
			{
				if (this.When[i].renameDefinition(originalName, newName))
					changed = true;
			}
			if (this.Otherwise)
				for (let i = 0; i < this.Otherwise.length; i++)
					if (this.Otherwise[i].renameDefinition(originalName, newName))
						changed = true;
			return changed;
		}
		//#endregion
		//#region override(ModuleComponent) replaceModuleReferences
		public		replaceModuleReferences(replace: NumberDictionary<number>): void
		{
			_.each(this.When, (c) => c.replaceModuleReferences(replace));
			_.each(this.Otherwise, (c) => c.replaceModuleReferences(replace));
		}
		//#endregion
		//#region override(ModuleComponent) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			_.each(this.When, (c) => c.translate(lang, application));
			_.each(this.Otherwise, (c) => c.translate(lang, application));
		}
		//#endregion
		//#region isFromQuestion
		public		isFromQuestion(question: Question):					boolean
		{
			let definitionName	= Definitions.questionPrefix + question.QuestionLabel;

	return	(	this.When.length === question.Semantics.length
			&&	(!this.Otherwise || this.Otherwise.length === 0)
			&&	_.every
				(	this.When,
					(conditionBlock, i) =>
					{
						let condition		= conditionBlock.Condition;

				return	(	condition instanceof Conditions.ConditionExpression
						&&	condition.ConditionVariable					=== definitionName
						&&	condition.ConditionOperator					=== 'IS'
						&&	condition.ConditionValues.length			=== 1
						&&	condition.ConditionValues[0]				=== question.Semantics[i]
						&&	conditionBlock.ConditionContents.length		=== 0
						);
					}
				)
			);
		}
		//#endregion
		//#region override(ModuleComponent) visitComponents
		public		*visitComponents(): Iterable<ModuleComponents.ModuleComponent>
		{
			yield this;
			for(var w of this.When)
				yield* deserialize(w).visitComponents();
			if(this.Otherwise != null)
			{
				for(var o of this.Otherwise)
					yield* deserialize(o).visitComponents();
			}
		}
		//#endregion

		static		$type:								string			= 'ModuleCase';
		//#region fromQuestion
		static		fromQuestion(question: Question): ModuleCase
		{
			let definitionName		= Definitions.questionPrefix + question.QuestionLabel.toUpperCase();
			let moduleCase			= new ModuleComponents.ModuleCase();

			_.each
			(	question.operativeSemantics(),
				(semantic) =>
				{
					if(semantic === 'DEFAULT')
						moduleCase.Otherwise	= [];
					else
					{
						let conditionBlock			= new ModuleComponents.ConditionBlock();
						let condition				= new Conditions.ConditionExpression();
						condition.ConditionVariable	= definitionName;
						condition.ConditionOperator	= 'IS';
						condition.ConditionValues	= [semantic];
						conditionBlock.Condition	= condition;

						moduleCase.When.push(conditionBlock);
					}
				}
			);

			return moduleCase;
		}
		//#endregion
	}
	//#endregion
	//#region class ModuleSelect
	export class ModuleSelect extends ModuleCase
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= ModuleSelect.$type;
			this.DefinitionName			= _.defaultTo(object && object.DefinitionName, '');
			this.Label					= _.defaultTo(object && object.Label,	'');
			this.InitialSequenceNumber	= _.defaultTo(object && object.InitialSequenceNumber, 1);
		}
		//#endregion

		public		DefinitionName:			string;
		public		Label:					string;
		public		InitialSequenceNumber:	number;

		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options):	JQuery
		{
			return $(_base).moduleSelect(options).val(this);
		}
		//#endregion

		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			if (module instanceof Modules.FlowModule)
				return false;
			return super.allowedIn(module, parent);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Select';
		}
		//#endregion

		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Select',
				hotKey:		'T',
				visible:	false,
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion
		//#region initConditions
		/**
		 * For subclasses to be notified when to auto prepare conditions of its child elements.
		 */
		public initCondition(): void
		{
			if (!this.initedCondition)
			{
				this.initedCondition = true;
				if (this.When)
					for (let i = 0; i < this.When.length; i++)
						(<ModuleComponents.SelectConditionBlock> this.When[i]).initCondition(this.DefinitionName, i + this.InitialSequenceNumber);
			}
		}
		/**
		 * Internal flag that allows initConditions to be rerun if changes were made to the When list.
		 */
		public initedCondition: boolean = false;
		//#endregion

		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			let result = super.scanDefinitions();
			if (this.DefinitionName)
				result.push(this.DefinitionName);
			return result;
		}
		//#endregion

		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = super.renameDefinition(originalName, newName);
			if (this.DefinitionName === originalName)
			{
				this.DefinitionName = newName;
				changed = true;
			}
			return changed;
		}
		//#endregion

		//#region isFromQuestion
		public		isFromQuestion(question: Question):					boolean
		{
			return false;
		}
		//#endregion

		static		$type:								string			= 'ModuleSelect';

	}
	//#endregion
	//#region class SelectConditionBlock
	export class SelectConditionBlock extends ConditionBlock
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);
			this.Condition = null;

			this.$type					= SelectConditionBlock.$type;
		}
		//#endregion
		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();
			this.Condition = null;	// the actual condition is always generated
			return serial;
		}
		//#endregion

		/**
		 * creates or replaces the Condition
		 * @param definitionName
		 * @param sequenceNumber
		 */
		public initCondition(definitionName: string, sequenceNumber: number): void
		{
			let cond = new Conditions.ConditionExpression(null);
			cond.ConditionVariable = definitionName;
			cond.ConditionOperator = 'IS';
			cond.ConditionValues = [sequenceNumber.toString()];
			this.Condition = cond;
		}

		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).selectConditionBlock(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			if (module instanceof Modules.FlowModule)
				return false;
			if (parent)
				return parent instanceof ModuleComponents.ModuleSelect;

			return super.allowedIn(module, null);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Select';
		}
		//#endregion

		//#region override(ModuleComponent) componentInserterMenu
		/**
		 * Disabled
		 * @param moduleType
		 * @param mcOptions
		 */
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
			return null;
/*
	return	{
				text:		'SelectCondition',
				hotKey:		'',
				visible:	false,
				enabled:	false,
				components:	[ ],
				preview:	$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			}
*/
		}
		//#endregion
		//#region override(ModuleComponent) branchInserterMenu
		public		branchInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options, enabled = true): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Select',
				hotKey:		'S',
				visible:	true,
				enabled:	true,
				components:	[ this ],
				preview:
					$('<div>').branchComponentInserter($.extend( { id: 'B' + this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			}
		}
		//#endregion

		static		$type:					string			= 'SelectConditionBlock';
	}
	//#endregion
	//#region class Note
	export class Note extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= Note.$type;
			this.NoteString				= _.defaultTo(object && object.NoteString,		[ String.empty ]);
			this.InternalNote			= _.defaultTo(object && object.InternalNote,	false);
			this.ToDo					= _.defaultTo(object && object.ToDo,			false);
		}
		//#endregion

		public		NoteString:				Array<string>;
		public		InternalNote:			boolean;
		public		ToDo:					boolean;

		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).note(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Note';
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Note',
				hotKey:		'N',
				visible:	[ 'FlowModule', 'InboundModule', 'EndOfCampaignMessage', 'OutboundModule', 'AnsweringMachine', 'SpeechModule', 'SmsModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion

		static		$type:					string			= 'Note';
	}
	//#endregion
	//#region class Question
	export class Question extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= Question.$type;
			this.QuestionType			= _.defaultTo(object && object.QuestionType,		<QuestionType>'Normal');
			this.QuestionLabel			= _.defaultTo(object && object.QuestionLabel,		String.empty);
			this.QuestionTags			= _.defaultTo(object && object.QuestionTags,		<StringDictionary<string>>{});
			this.DisplayText			= _.defaultTo(object && object.DisplayText,			null);
			this.QuestionPrompt			= _.defaultTo(object && object.QuestionPrompt,		new PromptLists.PromptList());
			this.Semantics				= _.defaultTo(object && object.Semantics,			new Array<string>());
			this.PardonMes				= _.defaultTo(object && object.PardonMes,			[ _.defaultTo(object && object.PardonMe, new PromptLists.PromptList()) ]);
			this.HoldPrompt				= _.defaultTo(object && object.HoldPrompt,			new PromptLists.PromptList());
			this.ReadyPrompt			= _.defaultTo(object && object.ReadyPrompt,			new PromptLists.PromptList());
			this.LoopTimeout			= _.defaultTo(object && object.LoopTimeout,			Question.defaultLoopTimeout);
			this.MaxTimeout				= _.defaultTo(object && object.MaxTimeout,			Question.defaultMaxTimeout);
			this.EnableAMD				= _.defaultTo(object && object.EnableAMD,			false);
			this.EnableDTMF				= _.defaultTo(object && object.EnableDTMF,			false);
			this.Verification			= _.defaultTo(object && object.Verification,		null);
			this.VerificationType		= _.defaultTo(object && object.VerificationType,	null);

			this.QuestionPrompt			= PromptLists.deserialize(this.QuestionPrompt);
			this.PardonMes				= _.map(this.PardonMes, (pm) => PromptLists.deserialize(pm));
			this.HoldPrompt				= PromptLists.deserialize(this.HoldPrompt);
			this.ReadyPrompt			= PromptLists.deserialize(this.ReadyPrompt);

			if(this.VerificationType === 'UNKNOWN')	this.VerificationType = null;
		}
		//#endregion

		public		QuestionType:			QuestionType;
		public		QuestionLabel:			string;
		public		QuestionTags:			StringDictionary<string>;
		public		DisplayText:			string;
		public		QuestionPrompt:			PromptLists.PromptList;
		public		Semantics:				Array<string>;
		public		PardonMes:				PromptLists.PromptList[];
		public		HoldPrompt:				PromptLists.PromptList;
		public		ReadyPrompt:			PromptLists.PromptList;
		public		LoopTimeout:			number;
		public		MaxTimeout:				number;
		public		EnableAMD:				boolean;
		public		EnableDTMF:				boolean;
		public		Verification:			string;
		public		VerificationType:		VerificationType;

		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();
			serial.QuestionPrompt	= this.QuestionPrompt.serialize();
			serial.PardonMes		= _.map(this.PardonMes, (pm) => pm.serialize());
			serial.HoldPrompt		= this.HoldPrompt.serialize();
			serial.ReadyPrompt		= this.ReadyPrompt.serialize();

			if(_.isNil(serial.VerificationType)) serial.VerificationType = 'UNKNOWN';

			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).question(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) unbind
		public		unbind(): void
		{
			if(this.QuestionPrompt)		this.QuestionPrompt.unbind();
			if(this.PardonMes)			_.each(this.PardonMes, (pm) => pm.unbind());
			if(this.HoldPrompt)			this.HoldPrompt.unbind();
			if(this.ReadyPrompt)		this.ReadyPrompt.unbind();
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Question';
		}
		//#endregion
		//#region override(ModuleComponent) insertInto
		public		insertInto(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			let page		= pageState.page;

			if(this.QuestionType === 'Normal' || this.QuestionType === 'OpenEnded')
			{
				if(!_.isNil(this.QuestionLabel) && this.QuestionLabel !== String.empty)
				{
					if(!(this.QuestionLabel.toUpperCase() in pageState.application.Labels))
					{
						page.applicationPage('updateLabel', this.QuestionLabel, this.ID, module.ModuleId);

						if(this.QuestionType === 'Normal')
						{
							let	definition	= Definitions.questionPrefix + this.QuestionLabel.toUpperCase;

							page.applicationPage('updateDefinition', Definitions.fromQuestion(this, lang), module.ModuleId);
						}
					}
				}
			}
		}
		//#endregion
		//#region override(ModuleComponent) removeFrom
		public		removeFrom(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			if(this.QuestionType === 'Normal')
			{
				let	definition	= Definitions.questionPrefix + this.QuestionLabel.toUpperCase();

				if(this.isValidLabel(pageState))
				{
					pageState.page.applicationPage('removeDefinition', definition, module.ModuleId);
				}
			}

			if(this.QuestionType === 'Normal' || this.QuestionType === 'OpenEnded')
			{
				if(this.isValidLabel(pageState))
				{
					pageState.page.applicationPage('removeLabel', this.QuestionLabel, module.ModuleId);
				}
			}
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Question',
				hotKey:		'Q',
				visible:	[ 'InboundModule', 'OutboundModule', 'SpeechModule', 'SmsModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion
		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return	_.uniq
					(	_.concat
						(	this.QuestionPrompt.scanDefinitions(),
							_.flatten(_.map(this.PardonMes, (pm) => pm.scanDefinitions())),
							this.HoldPrompt.scanDefinitions(),
							this.ReadyPrompt.scanDefinitions()
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			if((this.QuestionType === 'Normal' || this.QuestionType === 'OpenEnded') && this.isValidLabel())
			{
				return { [this.ID]: this.QuestionLabel };
			}
			else
				return {};
		}
		//#endregion
		//#region override(ModuleComponent) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			if(!Object.isNullUndefinedOrWhitespace(this.QuestionLabel))
			{
				if(this.QuestionLabel.length > 3 && this.QuestionLabel[this.QuestionLabel.length - 3] === '_' && Languages.has(this.QuestionLabel.slice(-2).toLowerCase()))
					this.QuestionLabel	= this.QuestionLabel.slice(0, this.QuestionLabel.length - 3);

				if(lang !== 'en')
					this.QuestionLabel	= this.QuestionLabel + '_' + lang.toUpperCase();
			}
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			if (this.QuestionPrompt && this.QuestionPrompt.renameDefinition(originalName, newName))
				changed = true;
			if (this.PardonMes && _.some(_.map(this.PardonMes, (pm) => pm.renameDefinition(originalName, newName))))
				changed = true;
			if (this.ReadyPrompt && this.ReadyPrompt.renameDefinition(originalName, newName))
				changed = true;
			if (this.HoldPrompt && this.HoldPrompt.renameDefinition(originalName, newName))
				changed = true;
			return changed;
		}
		//#endregion
		//#region operativeSemantics
		public		operativeSemantics(starTransfer: boolean = false): Array<string>
		{
			var semantics:	string[];

			if(_.isNil(this.Semantics))
				semantics	= [ 'DEFAULT' ];
			else
			if(this.Semantics.length === 2 && this.Semantics.includes('PASSED') && this.Semantics.includes('FAILED'))
				semantics	= _.map(this.Semantics, (s) => s);
			else
				semantics	= _.concat(this.Semantics, 'DEFAULT');

			if(starTransfer)
				return _.concat(semantics, '*');
			else
				return semantics;
		}
		//#endregion
		//#region defaultSemantic
		public		defaultSemantic(): string
		{
			if(_.isNil(this.Semantics) || this.Semantics.length !== 2 || !this.Semantics.includes('PASSED') || !this.Semantics.includes('FAILED'))
				return 'DEFAULT';
			else
				return 'FAILED';
		}
		//#endregion
		//#region isValidLabel
		public		isValidLabel(pageState?: PageStateProxy): boolean
		{
	return	(	Question.isValidLabel(this.QuestionLabel)
			&&	(!pageState || !pageState.application || pageState.application.Labels[this.QuestionLabel.toUpperCase()] === this.ID)
			);
		}
		//#endregion

		static		$type:					string			= 'Question';
		static		defaultLoopTimeout:		number			= 30;
		static		defaultMaxTimeout:		number			= 90;
		static		labelPrefix:			string			= 'Q_';

		//#region isValidLabel
		static		isValidLabel(label: string): boolean
		{
	return	(	(!_.isNil(label))
				&&	(label !== String.empty)
				&&	(label !== Question.labelPrefix)
				&&	(/^[A-Z][A-Z0-9_]*$/.test(label))
			);
		}
		//#endregion
	}
	//#endregion
	//#region class ScriptSnippet
	export class ScriptSnippet extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= ScriptSnippet.$type;
			this.FunctionName			= _.defaultTo(object && object.FunctionName,		null);
			this.Description			= _.defaultTo(object && object.Description,			null);
			this.ScriptContent			= _.defaultTo(object && object.ScriptContent,		null);
		}
		//#endregion

		public		FunctionName:			string;
		public		Description:			string;
		public		ScriptContent:			string;

		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).scriptSnippet(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Script';
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Script',
				hotKey:		'R',
				visible:	Permissions.authorScripts && ['InboundModule', 'EndOfCampaignMessage', 'OutboundModule', 'AnsweringMachine', 'SpeechModule', 'SmsModule'].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion

		static	$type:						string			= 'ScriptSnippet';
	}
	//#endregion
	//#region class Statement
	export class Statement extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= Statement.$type;
			this.StatementLabel			= _.defaultTo(object && object.StatementLabel,	String.empty);
			this.Prompts				= _.defaultTo(object && object.Prompts,			new PromptLists.PromptList());
			this.Tags					= _.defaultTo(object && object.Tags,			<StringDictionary<string>>{});

			this.Prompts				= PromptLists.deserialize(this.Prompts);
		}
		//#endregion

		public		StatementLabel:			string;
		public		Prompts:				PromptLists.PromptList;
		public		Tags:					StringDictionary<string>;

		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();
			serial.Prompts	= this.Prompts.serialize();
			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).statement(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) unbind
		public		unbind(): void
		{
			if(this.Prompts)	this.Prompts.unbind();
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Statement';
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Statement',
				hotKey:		'S',
				visible:	[ 'InboundModule', 'EndOfCampaignMessage', 'OutboundModule', 'AnsweringMachine', 'SpeechModule', 'SmsModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion
		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return	this.Prompts.scanDefinitions();
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			if (this.Prompts && this.Prompts.renameDefinition(originalName, newName))
				changed = true;
			return changed;
		}
		//#endregion
		//#region override(ModuleComponent) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			if(!Object.isNullUndefinedOrWhitespace(this.StatementLabel))
			{
				if(this.StatementLabel.length > 3 && this.StatementLabel[this.StatementLabel.length - 3] === '_' && Languages.has(this.StatementLabel.slice(-2).toLowerCase()))
					this.StatementLabel	= this.StatementLabel.slice(0, this.StatementLabel.length - 3);

				if(lang !== 'en')
					this.StatementLabel	= this.StatementLabel + '_' + lang.toUpperCase();
			}
		}
		//#endregion

		static		$type:					string			= 'Statement';
		static		labelPrefix:			string			= String.empty;
	}
	//#endregion
	//#region class Transfer
	export class Transfer extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= Transfer.$type;
			this.TransferLabel			= _.defaultTo(object && object.TransferLabel,		null);
			this.TransferType			= _.defaultTo(object && object.TransferType,		<TransferType>'TRANSFER');
			this.TransferNumber			= _.defaultTo(object && object.TransferNumber,		new PromptLists.PromptList());
			this.CallerID				= _.defaultTo(object && object.CallerID,			Transfer.defaultCallerID());
			this.Intro					= _.defaultTo(object && object.Intro,				new PromptLists.PromptList());
			this.Music					= _.defaultTo(object && object.Music,				new PromptLists.PromptList());
			this.WhisperLoopCount		= _.defaultTo(object && object.WhisperLoopCount,	0);
			this.Whisper				= _.defaultTo(object && object.Whisper,				new PromptLists.PromptList());
			this.Presence				= _.defaultTo(object && object.Presence,			new PromptLists.PromptList());
			this.IvrNavigation			= _.defaultTo(object && object.IvrNavigation,		new PromptLists.PromptList());
			this.PostAccept				= _.defaultTo(object && object.PostAccept,			new PromptLists.PromptList());
			this.LiveAgentApplication	= _.defaultTo(object && object.LiveAgentApplication,	null);

			this.TransferNumber			= PromptLists.deserialize(this.TransferNumber);
			this.CallerID				= PromptLists.deserialize(this.CallerID);
			this.Intro					= PromptLists.deserialize(this.Intro);
			this.Music					= PromptLists.deserialize(this.Music);
			this.Whisper				= PromptLists.deserialize(this.Whisper);
			this.Presence				= PromptLists.deserialize(this.Presence);
			this.IvrNavigation			= PromptLists.deserialize(this.IvrNavigation);
			this.PostAccept				= PromptLists.deserialize(this.PostAccept);
		}
		//#endregion

		public		TransferLabel:			string;
		public		TransferType:			TransferType;
		public		TransferNumber:			PromptLists.PromptList;
		public		CallerID:				PromptLists.PromptList;
		public		Intro:					PromptLists.PromptList;
		public		Music:					PromptLists.PromptList;
		public		WhisperLoopCount:		number;
		public		Whisper:				PromptLists.PromptList;
		public		Presence:				PromptLists.PromptList;
		public		IvrNavigation:			PromptLists.PromptList;
		public		PostAccept:				PromptLists.PromptList;
		public		LiveAgentApplication:	string;

		//#region override(ModuleComponent) serialize
		public		serialize(): any
		{
			let serial	= super.serialize();
			serial.TransferNumber	= this.TransferNumber.serialize();
			serial.CallerID			= this.CallerID.serialize();
			serial.Intro			= this.Intro.serialize();
			serial.Music			= this.Music.serialize();
			serial.Whisper			= this.Whisper.serialize();
			serial.Presence			= this.Presence.serialize();
			serial.IvrNavigation	= this.IvrNavigation.serialize();
			serial.PostAccept		= this.PostAccept.serialize();
			return serial;
		}
		//#endregion
		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).transfer(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) unbind
		public		unbind(): void
		{
			if(this.Intro)			this.Intro.unbind();
			if(this.Music)			this.Music.unbind();
			if(this.Whisper)		this.Whisper.unbind();
			if(this.Presence)		this.Presence.unbind();
			if(this.IvrNavigation)	this.IvrNavigation.unbind();
			if(this.PostAccept)		this.PostAccept.unbind();
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ConditionBlock
						||	parent instanceof LoopBlock
						||	parent instanceof Otherwise
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'Transfer';
		}
		//#endregion
		//#region override(ModuleComponent) insertInto
		public		insertInto(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			let page		= pageState.page;
			let application	= pageState.application;

			if(!_.isNil(this.TransferLabel) && this.TransferLabel !== String.empty)
			{
				if(!(this.TransferLabel.toUpperCase() in application.Labels))
				{
					page.applicationPage('updateLabel', this.TransferLabel, this.ID, module.ModuleId);
				}
			}
		}
		//#endregion
		//#region override(ModuleComponent) removeFrom
		public		removeFrom(module: Modules.Module, pageState: PageStateProxy, lang: string)
		{
			if(!_.isNil(this.TransferLabel) && this.TransferLabel !== String.empty && pageState.application.Labels[this.TransferLabel] === this.ID)
			{
				pageState.page.applicationPage('removeLabel', this.TransferLabel, module.ModuleId);
			}
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'Transfer',
				hotKey:		'T',
				visible:	[ 'InboundModule', 'OutboundModule', 'SpeechModule' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:		$('<div>').assemblyComponentInserter($.extend({ id: this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion
		//#region override(ModuleComponent) scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return	_.uniq
					(	_.concat
						(	this.TransferNumber.scanDefinitions(),
							this.CallerID.scanDefinitions(),
							this.Intro.scanDefinitions(),
							this.Music.scanDefinitions(),
							this.Whisper.scanDefinitions(),
							this.Presence.scanDefinitions(),
							this.IvrNavigation.scanDefinitions(),
							this.PostAccept.scanDefinitions()
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			if(!_.isNil(this.TransferLabel) && this.TransferLabel !== String.empty && this.TransferLabel !== Transfer.labelPrefix)
				return { [this.ID]: this.TransferLabel };
			else
				return {};
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			if (this.TransferNumber && this.TransferNumber.renameDefinition(originalName, newName))
				changed = true;
			if (this.CallerID && this.CallerID.renameDefinition(originalName, newName))
				changed = true;
			if (this.Intro && this.Intro.renameDefinition(originalName, newName))
				changed = true;
			if (this.Music && this.Music.renameDefinition(originalName, newName))
				changed = true;
			if (this.Whisper && this.Whisper.renameDefinition(originalName, newName))
				changed = true;
			if (this.Presence && this.Presence.renameDefinition(originalName, newName))
				changed = true;
			if (this.IvrNavigation && this.IvrNavigation.renameDefinition(originalName, newName))
				changed = true;
			if (this.PostAccept && this.PostAccept.renameDefinition(originalName, newName))
				changed = true;
			return changed;
		}
		//#endregion
		//#region override(ModuleComponent) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			if(!Object.isNullUndefinedOrWhitespace(this.TransferLabel))
			{
				if(this.TransferLabel.length > 3 && this.TransferLabel[this.TransferLabel.length - 3] === '_' && Languages.has(this.TransferLabel.slice(-2).toLowerCase()))
					this.TransferLabel	= this.TransferLabel.slice(0, this.TransferLabel.length - 3);

				if(lang !== 'en')
					this.TransferLabel	= this.TransferLabel+ '_' + lang.toUpperCase();
			}
		}
		//#endregion

		static		$type:											string			= 'Transfer';
		static		labelPrefix:											string			= 'T_';

		//#region defaultCallerID
		static		defaultCallerID():								PromptLists.PromptList
		{
			let dp			= new Prompts.DynamicPrompt();
			dp.Definition	= 'User PhoneNumber';
			let pl			= new PromptLists.PromptList();
			pl.IsMarked		= false;
			pl.List			= [ dp ];
			return pl;
		}
		//#endregion
		//#region defaultWhisperLoopCount
		static		defaultWhisperLoopCount:						number			= 0;
		//#endregion
	}
	//#endregion
	//#region class Otherwise
	export class Otherwise extends ModuleComponent
	{
		//#region constructor
		constructor(contents?: Array<ModuleComponent>)
		{
			super();

			this.Contents				= _.defaultTo(contents,		new Array<ModuleComponent>());
		}
		//#endregion

		public		Contents:				Array<ModuleComponent>;

		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).otherwise(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	(
						(	module instanceof Modules.FlowModule
						||	module instanceof Modules.InboundModule
						||	module instanceof Modules.OutboundModule
						||	module instanceof Modules.SpeechModule
						||	module instanceof Modules.SmsModule
						)
						&&
						(	_.isNil(parent)
						||	parent instanceof ModuleCase
						)
					);
		}
		//#endregion
		//#region override(ModuleComponent) branchInserterMenu
		public		branchInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options, enabled = true): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:			'Otherwise',
				hotKey:			'O',
				visible:		true,
				enabled:		enabled,
				components:		[ this ],
				preview:		$('<div>').branchComponentInserter($.extend( { id: 'B' + this.ID }, mcOptions)).add(this.widget(mcOptions)),
				operation:		'insert',
				insertAfter:	true,
			};
		}
		//#endregion
		//#region override(ModuleComponent) renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			for (let i = 0; i < this.Contents.length; i++)
				if (this.Contents[i].renameDefinition(originalName, newName))
					changed = true;
			return changed;
		}
		//#endregion

		static		$type:					string			= 'Note';
	}
	//#endregion
	//#region class HtmlContent
	//!!PENDING: If we abandon elizadyncontent plugin, the Title property can be removed.
	export class HtmlContent extends ModuleComponent
	{
		//#region constructor
		constructor(object?: any)
		{
			super(object);

			this.$type					= HtmlContent.$type;
			this.HTML					= _.defaultTo(object && object.HTML,	'Add content here');
			this.Title					= _.defaultTo(object && object.Title,	'Title');
		}
		//#endregion

		public		HTML:				string;
		public		Title:				string;

		//#region override(ModuleComponent) widget
		public		widget(options: Widget.ModuleComponent.Options): JQuery
		{
			return $(_base).htmlContent(options).val(this);
		}
		//#endregion
		//#region override(ModuleComponent) allowedIn
		public		allowedIn(module: Modules.Module, parent: ModuleComponent): boolean
		{
			return	module instanceof Modules.EmailModule;	//!! should be moduleType === "HTMLDynamicContent"
		}
		//#endregion
		//#region override(ModuleComponent) legend
		public		legend():				string
		{
			return 'HtmlContent';
		}
		//#endregion
		//#region override(ModuleComponent) componentInserterMenu
		public		componentInserterMenu(moduleType: string, mcOptions: Widget.ModuleComponent.Options): Widget.ComponentInserter.MenuItem
		{
	return	{
				text:		'HtmlContent',
				hotKey:		'N',
				visible:	[ 'HTMLDynamicContent' ].includes(moduleType),
				enabled:	true,
				components:	[ this ],
				preview:	$('<div>').assemblyComponentInserter(mcOptions).add(this.widget(mcOptions)),
				operation:	'insert',
			};
		}
		//#endregion

		static		$type:					string			= 'HTMLContent';
	}
	//#endregion

	//#region deserialize
	export function deserialize(object: any): ModuleComponent
	{
		if(object)
		{
			if(object instanceof ModuleComponent)
				return object;
			else
			{
				switch(object.$type)
				{
					case ConditionBlock.$type:		return new ConditionBlock(object);
					case GoTo.$type:				return new GoTo(object);
					case LoopBlock.$type:			return new LoopBlock(object);
					case ModuleAction.$type:		return new ModuleAction(object);
					case ModuleCase.$type:			return new ModuleCase(object);
					case Note.$type:				return new Note(object);
					case Question.$type:			return new Question(object);
					case ScriptSnippet.$type:		return new ScriptSnippet(object);
					case Statement.$type:			return new Statement(object);
					case Transfer.$type:			return new Transfer(object);
					case HtmlContent.$type:			return new HtmlContent(object);
					case ModuleSelect.$type:				return new ModuleSelect(object);
					case SelectConditionBlock.$type:return new SelectConditionBlock(object);
					default:						throw new Error(`Unknown ModuleComponent $type "${object.$type}"`);
				}
			}
		}
		else
			return null;
	}
	//#endregion
}

