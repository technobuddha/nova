namespace Applications
{
	//#region PopulateType
	type PopulationType		=	'Adult'
							|	'Pediatric'
							|	'GenderNeutral'
							|	'Household'
							;
	//#endregion
	//#region PasteResults
	export interface PasteResults
	{
		id:				number;
		name:			string;
	}
	//#endregion

	//#region Application
	export abstract class Application implements Definitions.DefinitionNameHost
	{
		constructor(object?: any)
		{
			this.Name					= _.defaultTo(object && object.Name,						null);
			this.ApplicationId			= _.defaultTo(object && object.ApplicationId,				null);
			this.ProgramId				= _.defaultTo(object && object.ProgramId,					null);
			this.Description			= _.defaultTo(object && object.Description,					null);
			this.Created				= _.defaultTo(object && object.Created,						null);
			this.CreatedUser			= _.defaultTo(object && object.CreatedUser,					null);
			this.LastModified			= _.defaultTo(object && object.LastModified,				null);
			this.LastModifiedUser		= _.defaultTo(object && object.LastModifiedUser,			null);
			this.PopulationType			= _.defaultTo(object && object.PopulationType,				<PopulationType>'Adult');
			this.Definitions			= _.defaultTo(object && object.Definitions,					<StringDictionary<Definitions.Definition>>{});
			this.Languages				= _.defaultTo(object && object.Languages,					new Array<string>());
			this.DefaultLanguage		= _.defaultTo(object && object.DefaultLanguage,				null);
			this.Labels					= _.defaultTo(object && object.Labels,						<StringDictionary<string>>{});
			this.IsRandom				= _.defaultTo(object && object.IsRandom,					false);
			this.ReleaseStateId			= _.defaultTo(object && object.ReleaseStateId,				0);

			this.Definitions = _.mapValues(this.Definitions, (definition) => Definitions.deserialize(definition));
			if (object && object.uri)
				this.uri = object.uri;
		}

		public		$type:							string;
		public		Name:							string;
		public		ApplicationId:					number;
		public		ProgramId:						number;
		public		Description:					string;
		public		Created:						Date;
		public		CreatedUser:					string;
		public		LastModified:					Date;
		public		LastModifiedUser:				string;
		public		PopulationType:					PopulationType;
		public		Definitions:					StringDictionary<Definitions.Definition>;
		public		Languages:						Array<string>;
		public		DefaultLanguage:				string;
		public		Labels:							StringDictionary<string>;
		public		IsRandom:						boolean;
		public		ReleaseStateId:					number;

		//#region uri
		public      uri:							string;

		//#region createModule
		public		createModule():					Modules.Module
		{
			return null;
		}
		//#endregion
		//#region serialize
		public		serialize():					Application
		{
			let serial			= $.extend( { $type: this.$type }, this ) as Application;
			serial.Definitions	= _.mapValues(this.Definitions, (d) => d.serialize());
			return serial;
		}
		//#endregion
		//#region getVariables
		public		getVariables(): StringDictionary<string>
		{
			let result:	StringDictionary<string>	= {};

			_.each
			(	this.Definitions,
				function(definition, name)
				{
					if(definition instanceof Definitions.Variable)
						result[definition.Name] = definition.Name;
				}
			);
			return result;
		}
		//#endregion
		//#region validateProperties
		public		validateProperties():	JQueryPromise<boolean>
		{
			let self:	Application	= this;

			return $.Deferred<boolean>(function(defer)
			{
				if(_.isNil(self.Name) || self.Name.trim() === String.empty)
					defer.resolve(false);
				else
				{
					Service.checkName(self.ProgramId, self.Name, self.ApplicationId)
					.done(defer.resolve)
					.fail(defer.reject);
				}
			}).promise();
		}
		//#endregion
		/**
		 * Report functions that depend on error free data can use this to get
		 * a list of errors to fix. These are intended to be displayed to the user
		 * where all context is part of the error message.
		 */
		public FindErrorsPreventingDistribution(): Array<string>
		{
			return [];
		}
		//#region legend
		public		legend():				string
		{
			return 'Generic';
		}
		//#endregion
		//#region getReference
		public		getReferenceByID(moduleID: number): ModuleReferences.ModuleReference
		{
			return null;
		}
		//#endregion
		//#region getReference
		public		getReferenceByName(moduleName: string): ModuleReferences.ModuleReference
		{
			return null;
		}
		//#endregion
		//#region renameDefinition
		/**
		 * Renames the given definition throughout the app.
		 * @param originalName
		 * @param newName
		 */
		public renameDefinition(originalName: string, newName: string) : boolean
		{
			return false;
		}
		//#endregion
		//#region	scanDefinitions
		// Should limit itself to content on Application, not in any modules...
		public		scanDefinitions():	Array<string>
		{
			return [];
		}
		//#endregion

	}
	//#endregion
	//#region FlowApplication
	export abstract class FlowApplication	extends Application
	{
		constructor(object?: any)
		{
			super(object);

			this.Flow					= _.defaultTo(object && object.Flow,	new ModuleReferences.ModuleReference());
			this.Modules				= _.defaultTo(object && object.Modules,		new Array<ModuleReferences.ModuleReference>());

			this.Flow					= ModuleReferences.deserialize(this.Flow);
			this.Modules				= _.map(this.Modules, (moduleReference) => ModuleReferences.deserialize(moduleReference));
		}

		public		Flow:							ModuleReferences.ModuleReference;
		public		Modules:						Array<ModuleReferences.ModuleReference>;

		//#region override(Application) serialize
		public		serialize():					FlowApplication
		{
			let serial		= super.serialize() as FlowApplication;
			serial.Flow		= this.Flow.serialize();
			serial.Modules	= _.map(this.Modules, (m) => m.serialize());
			return serial;
		}
		//#endregion
		//#region getReference
		public		getReferenceByID(moduleID: number): ModuleReferences.ModuleReference
		{
			if(this.Flow.Reference === moduleID)
				return this.Flow;
			else
			{
				let	mr:	ModuleReferences.ModuleReference	= null;

				_.each(this.Modules, (m) => { if(m.Reference === moduleID) { mr = m; } });
				return mr || super.getReferenceByID(moduleID);
			}
		}
		//#endregion
		//#region getReference
		public		getReferenceByName(moduleName: string): ModuleReferences.ModuleReference
		{
			if(this.Flow.Name.toLowerCase() === moduleName.toLowerCase())
				return this.Flow;
			else
			{
				let	mr:	ModuleReferences.ModuleReference	= null;

				_.each(this.Modules, (m) => { if(m.Name.toLowerCase() === moduleName.toLowerCase()) { mr = m; } });
				return mr || super.getReferenceByName(moduleName);
			}
		}
		//#endregion

		//#region renameDefinition
		/**
		 * Renames the given definition throughout the app.
		 * @param originalName
		 * @param newName
		 */
		public renameDefinition(originalName: string, newName: string) : boolean
		{
			let changed = super.renameDefinition(originalName, newName);
			return changed;
		}
		//#endregion

	}
	//#endregion
	//#region SpeechApplication
	export class SpeechApplication extends FlowApplication
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= SpeechApplication.$type;
			this.Outbound				= _.defaultTo(object && object.Outbound,	new ModuleReferences.ModuleReference());
			this.Inbound				= _.defaultTo(object && object.Inbound,		new ModuleReferences.ModuleReference());
			this.VoiceTalents			= _.defaultTo(object && object.VoiceTalents, new Array<string>());

			this.Outbound				= ModuleReferences.deserialize(this.Outbound);
			this.Inbound				= ModuleReferences.deserialize(this.Inbound);
		}

		public		Outbound:						ModuleReferences.ModuleReference;
		public		Inbound:						ModuleReferences.ModuleReference;
		public		VoiceTalents:					Array<string>;

		//#region override(Application) createModule
		public		createModule():					Modules.SpeechModule
		{
			let module	= new Modules.SpeechModule();
			module.ApplicationId	= this.ApplicationId;
			return module;
		}
		//#endregion
		//#region override(FlowApplication) serialize
		public		serialize():					SpeechApplication
		{
			let serial		= super.serialize() as SpeechApplication;
			serial.Outbound	= this.Outbound.serialize();
			serial.Inbound	= this.Inbound.serialize();
			return serial;
		}
		//#endregion
		//#region override(Application) validateProperties
		public		validateProperties():			JQueryPromise<boolean>
		{
			let self:	SpeechApplication	= this;
			let svp							= super.validateProperties.bind(this);

			return $.Deferred<boolean>(function(defer)
			{
				svp()
				.done
				(	function(result)
					{
						defer.resolve
						(	result																		&&
							_.every(self.VoiceTalents, function(v) { return VoiceTalents.has(v); } )	&&
							_.every
							(	self.Languages,
								function(l)
								{
							return	Languages.has(l) &&
									_.some
									(	self.VoiceTalents,
										function(v)
										{
											return VoiceTalents.get(v).Language === l;
										}
									);
								}
							)																			&&
							Languages.has(self.DefaultLanguage)											&&
							self.Languages.includes(self.DefaultLanguage)
						);
					}
				)
				.fail(defer.reject);
			}).promise();
		}
		//#endregion
		//#region legend
		public		legend():				string
		{
			return 'Speech';
		}
		//#endregion
		//#region getReference
		public		getReferenceByID(moduleID: number): ModuleReferences.ModuleReference
		{
			if(this.Outbound.Reference === moduleID)
				return this.Outbound;
			else
			if(this.Inbound.Reference === moduleID)
				return this.Inbound;
			else
				return super.getReferenceByID(moduleID);
		}
		//#endregion
		//#region getReference
		public		getReferenceByName(moduleName: string): ModuleReferences.ModuleReference
		{
			if(this.Outbound.Name.toLowerCase() === moduleName.toLowerCase())
				return this.Outbound;
			else
			if(this.Inbound.Name.toLowerCase() === moduleName.toLowerCase())
				return this.Inbound;
			else
				return super.getReferenceByName(moduleName.toLowerCase());
		}
		//#endregion

		static		$type:							string			= 'SpeechApplication';
	}
	//#endregion
	//#region SmsApplication
	export class SmsApplication extends FlowApplication
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= SmsApplication.$type;
			this.Stop					= _.defaultTo(object && object.Stop,		new PromptLists.PromptList());
			this.Help					= _.defaultTo(object && object.Help, new PromptLists.PromptList());

			this.Stop					= PromptLists.deserialize(this.Stop);
			this.Help					= PromptLists.deserialize(this.Help);
		}

		public		Stop:							PromptLists.PromptList;
		public		Help:							PromptLists.PromptList;

		//#region override(Application) createModule
		public		createModule():					Modules.SmsModule
		{
			let module	= new Modules.SmsModule();
			module.ApplicationId	= this.ApplicationId;
			return module;
		}
		//#endregion
		//#region override(FlowApplication) serialize
		public		serialize():					SmsApplication
		{
			let serial	= super.serialize() as SmsApplication;
			serial.Stop	= this.Stop.serialize();
			return serial;
		}
		//#endregion
		//#region override(Application) validateProperties
		public		validateProperties():			JQueryPromise<boolean>
		{
			let self:	SmsApplication	= this;
			let svp						= super.validateProperties.bind(this);

			return $.Deferred<boolean>(function(defer)
			{
				svp()
				.done
				(	function(result)
					{
						defer.resolve
						(	result																		&&
							_.every(self.Languages, function(l) { return	Languages.has(l);} )		&&
							Languages.has(self.DefaultLanguage)											&&
							self.Languages.includes(self.DefaultLanguage)

						);
					}
				)
				.fail(defer.reject);
			}).promise();
		}
		//#endregion
		//#region renameDefinition
		/**
		 * Renames the given definition throughout the app.
		 * @param originalName
		 * @param newName
		 */
		public renameDefinition(originalName: string, newName: string) : boolean
		{
			let changed = super.renameDefinition(originalName, newName);
			if (this.Stop && this.Stop.renameDefinition(originalName, newName))
				changed = true;
			if (this.Help && this.Help.renameDefinition(originalName, newName))
				changed = true;
			return changed;
		}
		//#endregion

		//#region legend
		public		legend():				string
		{
			return 'SMS';
		}
		//#endregion

		static		$type:							string				= 'SmsApplication';
	}
	//#endregion
	//#region EmailApplication
	export class EmailApplication extends FlowApplication
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= EmailApplication.$type;
			if (object && object.LanguageData)
				this.LanguageData			= _.mapValues(object.LanguageData, (data) => new EmailLanguage(data));
		// fix old data which doesn't have this property
			if (_.isNil(this.LanguageData))
				this.LanguageData = {
					en:		new EmailLanguage({
						Rules: getEmailDefaultRule('en')
					})
				};


/* OBSOLETE
			this.FromField				= _.defaultTo(object && object.FromField,		new PromptLists.PromptList());
			this.SubjectLine			= _.defaultTo(object && object.SubjectLine,		new PromptLists.PromptList());
			this.LanguageRules			= _.defaultTo(object && object.LanguageRules,	<StringDictionary<Conditions.Condition>>{});

			this.FromField				= PromptLists.deserialize(this.FromField);
			this.SubjectLine			= PromptLists.deserialize(this.SubjectLine);
			this.LanguageRules			= _.mapValues(this.LanguageRules, (c) => Conditions.deserialize(c));
*/
		}

		public		LanguageData:					StringDictionary<EmailLanguage>;
/* OBSOLETE
		public		FromField:						PromptLists.PromptList;
		public		SubjectLine:					PromptLists.PromptList;
		public		LanguageRules:					StringDictionary<Conditions.Condition>;
*/
		//#region override(Application) createModule
		public		createModule():					Modules.EmailModule
		{
			let module	= new Modules.EmailModule();
			module.ApplicationId	= this.ApplicationId;
			return module;
		}
		//#endregion
		//#region override(FlowApplication) serialize
		public		serialize():					EmailApplication
		{
			let serial				= super.serialize() as EmailApplication;
			serial['LanguageData'] 	= <any>_.mapValues(this.LanguageData, (data) => data.serialize());
/*
			serial.FromField		= this.FromField.serialize();
			serial.SubjectLine		= this.SubjectLine.serialize();
			serial.LanguageRules	= _.mapValues(this.LanguageRules, (rule) => rule.serialize());
*/
			return serial;
		}
		//#endregion
		//#region override(Application) validateProperties
		public		validateProperties():			JQueryPromise<boolean>
		{
			let self:	EmailApplication	= this;
			let svp							= super.validateProperties.bind(this);

			return $.Deferred<boolean>(function(defer)
			{
				svp()
				.done
				(	function(result)
					{
						defer.resolve
						(	result																		&&
							_.every(self.Languages, function(l) { return	Languages.has(l);} )		&&
							Languages.has(self.DefaultLanguage)											&&
							self.Languages.includes(self.DefaultLanguage)

						);
					}
				)
				.fail(defer.reject);
			}).promise();
		}
		//#endregion
		/**
		 * Report functions that depend on error free data can use this to get
		 * a list of errors to fix. These are intended to be displayed to the user
		 * where all context is part of the error message.
		 */
		public FindErrorsPreventingDistribution(): Array<string>
		{
			let messages = [];
			for (let langCode in this.LanguageData)
			{
				let staticMsg = ` in Application Properties for ${Languages.get(langCode).Name}.`;
				let ld = this.LanguageData[langCode];
				if (!ld.FromField || ld.FromField.isEmpty())
					messages.push('[From email address] is required' + staticMsg);
				if (!ld.SubjectLine || ld.SubjectLine.isEmpty())
					messages.push('[Subject Line] is required' + staticMsg);
				if (!ld.Preheader || ld.Preheader.isEmpty())
					messages.push('[Preheader] is required' + staticMsg);
			}

			return messages;
		}

		//#region renameDefinition
		/**
		 * Renames the given definition throughout the app.
		 * @param originalName
		 * @param newName
		 */
		public renameDefinition(originalName: string, newName: string) : boolean
		{
			let changed = super.renameDefinition(originalName, newName);
			for (let name in this.LanguageData)
			{
				let ld = this.LanguageData[name];
				if (ld.renameDefinition(originalName, newName))
					changed = true;
			}
			return changed;
		}
		//#endregion

		//#region	scanDefinitions
		public		scanDefinitions():	Array<string>
		{
			let items = [];
			for (let name in this.LanguageData)
			{
				let ld = this.LanguageData[name];
				items = items.concat(ld.scanDefinitions());
			}
			return items;
		}
		//#endregion

		//#region legend
		public		legend():				string
		{
			return 'Email';
		}
		//#endregion

		static		$type:							string		= 'EmailApplication';
	}
	//#endregion

	/**
	 * 	Values in a Dictionary where each represents data for a single language
	 * defined in an EmailApplication.
	 */
	export class EmailLanguage implements Definitions.DefinitionNameHost
	{
		constructor(object?: any)
		{
			this.FromField		= _.defaultTo(object && object.FromField,		new PromptLists.PromptList());
			this.FromField		= PromptLists.deserialize(this.FromField);
			this.FromDisplayName		= _.defaultTo(object && object.FromDisplayName,		new PromptLists.PromptList());
			this.FromDisplayName		= PromptLists.deserialize(this.FromDisplayName);
			this.SubjectLine	= _.defaultTo(object && object.SubjectLine,		new PromptLists.PromptList());
			this.SubjectLine	= PromptLists.deserialize(this.SubjectLine);
			this.Preheader	= _.defaultTo(object && object.Preheader,		new PromptLists.PromptList());
			this.Preheader	= PromptLists.deserialize(this.Preheader);
			if (object && object.Rules)
				this.Rules		= Conditions.deserialize(object.Rules);
			else
				this.Rules		= null;	// new Conditions.ConditionExpression();

		}
		public		FromField:				PromptLists.PromptList;
		public		FromDisplayName:		PromptLists.PromptList;
		public		SubjectLine:			PromptLists.PromptList;
		public		Preheader:				PromptLists.PromptList;
		public		Rules:					Conditions.Condition;

		//#region serialize
		public		serialize():					Object
		{
			let serial				= {};
			serial['FromField']		= this.FromField.serialize();
			serial['FromDisplayName']	= this.FromDisplayName.serialize();
			serial['SubjectLine']	= this.SubjectLine.serialize();
			serial['Preheader']	= this.Preheader.serialize();
			serial['Rules']			= this.Rules ? this.Rules.serialize() : null;
			return serial;
		}
		//#endregion
		//#region	scanDefinitions
		public		scanDefinitions():	Array<string>
		{
			let items = [];
			if (this.FromField)
				items = items.concat(this.FromField.scanDefinitions());
			if (this.FromDisplayName)
				items = items.concat(this.FromDisplayName.scanDefinitions());
			if (this.SubjectLine)
				items = items.concat(this.SubjectLine.scanDefinitions());
			if (this.Preheader)
				items = items.concat(this.Preheader.scanDefinitions());
			if (this.Rules)
				items = items.concat(this.Rules.scanDefinitions());
			return items;
		}
		//#endregion

		public renameDefinition(originalName: string, newName: string) : boolean
		{
			let changed = false;
			if (this.FromField && this.FromField.renameDefinition(originalName, newName))
				changed = true;
			if (this.FromDisplayName && this.FromDisplayName.renameDefinition(originalName, newName))
				changed = true;
			if (this.SubjectLine && this.SubjectLine.renameDefinition(originalName, newName))
				changed = true;
			if (this.Preheader && this.Preheader.renameDefinition(originalName, newName))
				changed = true;
			if (this.Rules && this.Rules.renameDefinition(originalName, newName))
				changed = true;

			return changed;
		}

	}

	//#region defaultCondition
	export function getEmailDefaultRule(lang: string) : Conditions.Condition
	{
		//let ruleCondition = new Conditions.ConditionGroup();
		//ruleCondition.ConditionConjunction = 'AND';
		//ruleCondition.Conditions.push
		//(	new Conditions.ConditionExpression
		//	(
		//		{
		//			ConditionVariable:	'User Language',
		//			ConditionOperator:	'IS',
		//			ConditionValues:	[_.defaultTo(lang, 'en')]
		//		}
		//	)
		//);

		let ruleCondition = new Conditions.ConditionExpression
		(
			{
				ConditionVariable:	String.empty,
				ConditionOperator:	'IS',
//				ConditionValues:	[_.defaultTo(lang, 'en')]
			}
		);
		return ruleCondition;
	}

	//#endregion

	//#region CompleteApplication
	export class CompleteApplication
	{
		constructor(object?: any)
		{
			this.$type							= CompleteApplication.$type;
			this.Application					= _.defaultTo(object && object.Application,	null);
			this.Modules						= _.defaultTo(object && object.Modules,		<NumberDictionary<Modules.Module>>{});

			this.Application					= deserialize(this.Application);
			this.Modules						= _.mapValues(this.Modules, (module) => Modules.deserialize(module));
		}

		public		$type:						string;
		public		Application:				Application;
		public		Modules:					NumberDictionary<Modules.Module>;

		public		serialize()
		{
			let serial			= $.extend( { $type: this.$type }, this ) as CompleteApplication;
			serial.Application	= this.Application.serialize();
			serial.Modules		= _.mapValues(this.Modules, (m) => m.serialize());
			return serial;
		}

		static		$type: string	=	'CompleteApplication';
	}
	//#endregion
	//#region ModuleOperation
	type ModuleOperation	=	'update'
							|	'add'
							|	'remove'
							;
	//#endregion
	//#region ModuleDefinitionOperation
	export interface ModuleDefinitionOperation
	{
		operation:	ModuleOperation;
		to?:		Definitions.Definition;
		from?:		Definitions.Definition;
	}
	//#endregion
	//#region ModuleLabelOperation
	export interface ModuleLabelOperation
	{
		operation:	ModuleOperation;
		to?:		string;
		from?:		string;
	}
	//#endregion
	//#region SnapShot
	// Represents all of the data needed to restore an application,
	// its modules, definitions, and labels.
	// Used in ApplicationPage.useSnapShot function.
	export class SnapShot
	{
		constructor(object?: any)
		{
			this.isDirty			= _.defaultTo(object && object.isDirty,				false);
			this.application		= _.defaultTo(object && object.application,			new Applications.SpeechApplication());
			this.reopenModuleIds	= _.defaultTo(object && object.reopenModuleIds,		new Array<number>());
			this.moduleDefinitions	= _.defaultTo(object && object.moduleDefinitions,	<StringDictionary<StringDictionary<ModuleDefinitionOperation>>>{});
			this.moduleLabels		= _.defaultTo(object && object.moduleLabels,		<StringDictionary<StringDictionary<ModuleLabelOperation>>>{});;
			this.definitions		= _.defaultTo(object && object.definitions,			<StringDictionary<Definitions.Definition>>{});
			this.labels				= _.defaultTo(object && object.labels,				<StringDictionary<string>>{});
			this.modules			= _.defaultTo(object && object.modules,				<NumberDictionary<Modules.Module>>{});
			this.moduleIsDirty		= _.defaultTo(object && object.moduleIsDirty,		<NumberDictionary<boolean>>{});

			this.application		= Applications.deserialize(this.application);
			this.moduleDefinitions	= _.mapValues(this.moduleDefinitions, (a) => _.mapValues(a, (mdo) => ({ operation: mdo.operation, to: Definitions.deserialize(mdo.to), from: Definitions.deserialize(mdo.from) })));
			this.definitions		= _.mapValues(this.definitions, (d) => Definitions.deserialize(d));
			this.modules			= _.mapValues(this.modules, (m) => Modules.deserialize(m));
		}

		public		$unique:			string;
		public		isDirty:			boolean;															// state of the application's dirty flag
		public		application:		Application;														// application object
		public		reopenModuleIds:	number[];															// ModuleIDs to reopen
		public		moduleDefinitions:	StringDictionary<StringDictionary<ModuleDefinitionOperation>>;		// maps to widget.moduleDefinitions
		public		moduleLabels:		StringDictionary<StringDictionary<ModuleLabelOperation>>;			// maps to widget.moduleLabels
		public		definitions:		StringDictionary<Definitions.Definition>;							// maps to widget.definitions
		public		labels:				StringDictionary<string>;											// maps to widget.labels
		public		modules:			NumberDictionary<Modules.Module>;									// each module in the app, where the property is the moduleID and value is the module object
		public		moduleIsDirty:		NumberDictionary<boolean>;											//

		public		serialize(): SnapShot
		{
			let serial:	SnapShot	= $.extend({}, this);
			serial.application		= this.application.serialize();
			serial.modules			= _.mapValues(this.modules, (m) => m.serialize());
			return serial;
		}
		;
	}
	//#endregion

	//#region pages
	// each entry has a property name built from the ApplicationID.
	// If it has a version too, it is a name built from ApplicationID + "_" + versionId
	// The values are the jquery element for the page.
	let pages:	StringDictionary<JQuery>	= {};
	//#endregion

	//#region initialize
	export function initialize(callback)
	{
		$('.explorerSheet').explorerSheet('refresh');
		if(callback) callback();
	}
	//#endregion
	//#region getPagesId
	function getPagesID(applicationID: number, versionID: number): string
	{
		return versionID ? `${applicationID}_${versionID}` : applicationID.toString();
	}
	//#endregion
	//#region getPage
	// Returns the jquery element for the page identified by the ids (versionId can be null).
	// If not found, returns null.
	export function getPage(applicationId: number, versionId: number): JQuery
	{
		return pages[getPagesID(applicationId, versionId)] || null;
	}
	//#endregion
	//#region createEmptyApplicationPage
	// Use to add an ApplicationPage widget to the UI.
	// It does not establish the application data, just the ID.
	export function createEmptyApplicationPage(applicationId: number, versionId: number, options?: Widget.ApplicationPage.Options): JQuery
	{
		let page = pages[getPagesID(applicationId, versionId)] = $('<section>').applicationPage(options);
		$('.pageManager').pageManager('addPage', page);
		return page;
	}
	//#endregion
	//#region deserialize
	export function deserialize(object: any): Application
	{
		if(object)
		{
			if(object instanceof Application)
				return object;
			else
			{
				switch(object.$type)
				{
					case SpeechApplication.$type:			return new SpeechApplication(object);
					case SmsApplication.$type:				return new SmsApplication(object);
					case EmailApplication.$type:			return new EmailApplication(object);
					default:
						throw new TypeError(`Application $type "${object.$type}" not recognized.`);
				}
			}
		}
		else
			return null;
	}
	//#endregion

	//#region Service
	export namespace Service
	{
		//#region uniqueName
		export function uniqueName(baseName: string, programID: number)
		{
			return Ajax<string>('Applications', 'UniqueName', { baseName: baseName, programID: programID });
		}
		//#endregion
		//#region paste
		export function paste(programID: number, completeApplication: Applications.CompleteApplication, unbind: boolean)
		{
			return Ajax<PasteResults>('Applications', 'Paste', { programID: programID, clipboard: JSON.stringify(completeApplication.serialize()), unbind: unbind });
		}
		//#endregion
		//#region checkName
		export function checkName(programID: number, applicationName: string, applicationID: number)
		{
			return Ajax<boolean>('Applications', 'CheckName', { programID: programID, applicationName: applicationName, applicationID: applicationID })
		}
		//#endregion
		//#region load
		export function load(applicationID: number)
		{
			return $.Deferred<Application>(function(defer)
			{
				Ajax<Application>('Applications', 'Load', { id: applicationID })
				.done
				(	function(object)
				{
						defer.resolve(Applications.deserialize(object));
					}
				)
				.fail(defer.resolve)
				;
			}).promise();
		}
		//#endregion
		//#region create
		export function create(applicationType: string, programID: number)
		{
			return $.Deferred<Application>(function(defer)
			{
				Ajax<Application>('Applications', 'New', { applicationType: applicationType, programID: programID })
				.done
				(	function(object)
					{
						defer.resolve(deserialize(object));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region validateApplication
		export function validateApplication
		(	applicationID:				number,
			versionID:					number,
			continueIfMissingPrompts:	boolean		= false,
			continueIfMissingGrammars:	boolean		= false
		): JQueryPromise<string[]>
		{
			return Ajax<string[]>
			(	'Applications',
				'ValidateApplication',
				{
					applicationId:				applicationID,
					versionId:					versionID,
					continueIfMissingPrompts:	continueIfMissingPrompts,
					continueIfMissingGrammars:	continueIfMissingGrammars
				}
			);
		}
		//#endregion
		//#region complete
		export function complete(applicationID: number): JQueryPromise<CompleteApplication>
		{
			return $.Deferred<CompleteApplication>(function(defer)
			{
				Ajax<any>('Applications', 'Complete', { id: applicationID })
				.done
				(	function(ca)
					{
						defer.resolve( new CompleteApplication(ca) );
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region propertiesChanged
		export function propertiesChanged(applicationID: number): JQueryPromise<void>
		{
			return Ajax<void>('Applications', 'PropertiesChanged', { applicationID: applicationID } );
		}
		//#endregion
		//#region uniqueNames
		export function uniqueNames(): JQueryPromise<Array<string>>
		{
			return Ajax<Array<string>>('Applications', 'UniqueNames');
		}
		//#endregion
		//#region publishRecordingList
		export function publishRecordingList(applicationID: number, voiceTalent: string, report: string): JQueryPromise<void>
		{
			return Ajax<void>('Applications', 'PublishRecordingList', { id: applicationID, voiceTalentName: voiceTalent, report: report });
		}
		//#endregion
		//#region generateRecordingList
		export interface RecordingList
		{
			Summary:						NumberDictionary<RecordingListSummary>;
			Reports:						StringDictionary<string>;
			Errors:							Array<string>;
			Refresh:						boolean;
			Severity:						string;
		}

		interface RecordingListSummary
		{
			Name:							string;
			Marked:							number;
			Unmarked:						number;
			Bound:							number;
			Unbound:						number;
			Errors:							Array<string>;
			HasErrors:						boolean;
		}

		export function generateRecordingList(applicationID: number, markAndAutoBind: boolean = false, voiceTalent: string = ''): JQueryPromise<RecordingList>
		{
			return Ajax<RecordingList>('Applications', 'GenerateRecordingList', { id: applicationID, markAndAutoBind: markAndAutoBind, voiceTalentOverrides: voiceTalent });
		}

		export function componentRecordingList(application: Applications.SpeechApplication, component: ModuleComponents.ModuleComponent, moduleID: number, moduleName: string, voiceTalentName: string)
		{
			return Ajax<RecordingList>
			(	'Applications',
				'ComponentRecordingList',
				{
					applicationJSON:	JSON.stringify(application.serialize()),
					componentJSON:		JSON.stringify(component.serialize()),
					moduleID:			moduleID,
					voiceTalentName:	voiceTalentName,
				}
			);
		}
		//#endregion
		//#region remove
		export function remove(applicationID: number): JQueryPromise<void>
		{
			return Ajax<void>('Applications', 'Remove', { applicationID: applicationID } );
		}
		//#endregion
		//#region saveAs
		export function save(application: Application, modules: Array<Modules.Module>): JQueryPromise<Application>
		{
			return $.Deferred<Application>(function(defer)
			{
				Ajax<any>('Applications', 'Save', { applicationJSON: JSON.stringify(application.serialize()), moduleJSON: _.map(modules, (module) => JSON.stringify(module.serialize())) })
				.done
				(	function(application)
				{

						defer.resolve(deserialize(application));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region outreachExistsInSalesforce
		export function outreachExistsInSalesforce(applicationID: number, programID: number): JQueryPromise<string>
		{
			return Ajax<string>('Applications', 'OutreachExistsInSalesforce', { outreachId: applicationID, programId: programID });
		}
		//#endregion
	}
	//#endregion
	//#region Editor
	export namespace Editor
	{
		//#region open
		// ASYNC
		// VersionId is null when there is no version begin setup.
		// promise resolve - Passes the page jquery element to done functions.
		// promise reject - Called on failure
		export function open(applicationID: number, versionID?: number, forceEditMode?: boolean, initialModuleID?: number, uri?: string): JQueryPromise<JQuery>
		{
			return $.Deferred<JQuery>(function(defer)
			{
				let pagesId = getPagesID(applicationID, versionID);
				if(pagesId in pages)
				{
					if(pages[pagesId])
					{
						pages[pagesId].page('restore');
						if(initialModuleID)
						{
							pages[pagesId].applicationPage('activateModule', initialModuleID)
							.done
							(	function()
								{
									defer.resolve(pages[pagesId]);
								}
							)
							.fail(defer.reject)
							;
						}
						else
							defer.resolve(pages[pagesId]);
					}
				}
				else
				{
					pages[applicationID]	= null;

					Applications.Service.load(applicationID)
					.done
					(	function(application)
						{
							let page = pages[applicationID] = Applications.createEmptyApplicationPage
							(	applicationID,
								versionID,
								{
									initialModule:			initialModuleID,
									editingBalloons:		!forceEditMode,
									delayEditingBalloons:	forceEditMode,
								}
							);
							application.uri = uri;
							page.applicationPage('setValue', application);

							if(forceEditMode)
							{
								page.applicationPage('startEditing', false)
								.done
								(	function()
									{
										defer.resolve($(page));
									}
								)
								.fail(defer.reject);
							}
							else
								defer.resolve($(page));
						}
					)
					.fail(defer.reject);
				}
			}).promise();
		}
		//#endregion
		//#region create
		export function create(applicationType: string, programID: number): void
		{
			Applications.Service.create(applicationType, programID)
			.done
			(	function(application)
				{
					Applications.createEmptyApplicationPage
					(	application.ApplicationId,
						null,
						{
							editingBalloons:		false,
							delayEditingBalloons:	true
						}
					)
					.applicationPage('setValue', application)
					;

					$('.explorerSheet').explorerSheet('addApplication', programID, application.ApplicationId, application.Name);
				}
			);
		}
		//#endregion
		//#region close
		export function close(applicationId, versionId)
		{
			delete pages[getPagesID(applicationId, versionId)];
		}

		/**
		 * Closes all page windows.
		 */
		export function closeAll(): JQueryPromise<any>
		{
			return closeAllForAppId(null);
		}

		/**
		 * Closes any Page window that has the app ID, including versions.
		 * @param applicationId - if null, it closes all
		*	@returns {promise}	
		 */
		export function closeAllForAppId(applicationId) : JQueryPromise<any>
		{
			return $.Deferred(function(defer)
			{
				let jobs = [] as JQueryPromise<void>[];
				for (let pageID in pages)
				{
					if (!applicationId ||
						(pageID == applicationId) || // note: pageID is a string, appId is integer. == is selected intentionally
						pageID.startsWith(applicationId + '_'))
						jobs.push(pages[pageID].page('close'));
				}
				let when = $.whenAll(jobs);
				when.done(function()
				{
					defer.resolve();
				}).fail(function()
				{
					defer.fail();
				});
			}).promise();
		}
		//#endregion
		//#region importScript
		export function importScript(programID: number): void
		{
			Dialogs.form
			(
				{
					form:
					{
						rows:
						[
							//#region Script
							{
								label:			'Script',
								columns:
								[
									UI.Field.textarea
									(	String.empty,
										{
											name:			'script',
											required:		true,
											placeholder:	'Paste script here'
										}
									)
								]
							},
							//#endregion
							//#region Inbound Modules
							{
								label:			'Inbound Modules',
								columns:
								[
									UI.Field.checkbox
									(	false,
										{
											name:			'inbound',
										}
									)
								]
							},
							//#endregion
							//#region Outbound Modules
							{
								label:			'Outbound Modules',
								columns:
								[
									UI.Field.checkbox
									(	false,
										{
											name:			'outbound',
										}
									)
								]
							}
							//#endregion
						]
					},
					className:	'importScript',
					title:		'Import Script'
				}
			)
			//#region OK
			.done
			(	function(form)
				{
					let script		= form.find('[name=script]').val();
					let inbound		= form.find('[name=inbound]').is(':checked');
					let outbound	= form.find('[name=outbound]').is(':checked');

					Import.Service.application(programID, script, inbound, outbound)
					.done
					(	function(result)
						{
							//#region OK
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
									message,
									{
										callback:	function()
										{
											$('.explorerSheet').explorerSheet('addApplication', programID, result.ApplicationId, result.Name);
											Applications.Editor.open(result.ApplicationId, null, true);
										}
									}
								);
							}
							//#endregion
							//#region Errors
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
							//#endregion
						}
					);
				}
			)
			//#endregion
			;
		}
		//#endregion import
		//#region copy
		export function copy(applicationID: number): void
		{
			if(applicationID in pages)
				InternalClipboard.copy('applications', new InternalClipboard.Clipboard([ pages[getPagesID(applicationID, null)].applicationPage('copy') ]));
			else
			{
				Service.complete(applicationID)
				.done
				(	function(copy)
					{
						InternalClipboard.copy('applications', new InternalClipboard.Clipboard([ copy.serialize() ]));
					}
				);
			}
		}
		//#endregion
		//#region paste
		export function paste(programID: number): void
		{
			ApplicationPasteResolver(programID)
			.done
			(	function(result: any)
				{
					$('.explorerSheet').explorerSheet('addApplication', programID, result.id, result.name);
					Applications.Editor.open(result.id, null, true);
				}
			);
		}
		//#endregion
	}
	//#endregion
}
