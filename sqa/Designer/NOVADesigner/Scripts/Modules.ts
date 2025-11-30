namespace Modules
{
	import	ModuleComponent	= ModuleComponents.ModuleComponent;
	import	ModuleReference	= ModuleReferences.ModuleReference;

	//#region class Module
	export abstract class Module implements Definitions.DefinitionNameHost
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			this.ApplicationId			= _.defaultTo(object && object.ApplicationId,		0);
			this.Name					= _.defaultTo(object && object.Name,				null);
			this.ModuleId				= _.defaultTo(object && object.ModuleId,			0);
			this.ModuleTags				= _.defaultTo(object && object.ModuleTags,			<StringDictionary<string>>{});
			this.IsTemplate				= _.defaultTo(object && object.IsTemplate,			false);
			this.BasedOnTemplate		= _.defaultTo(object && object.BasedOnTemplate,		null);
			this.BasedOnCopy			= _.defaultTo(object && object.BasedOnCopy,			null);
			this.IsRandom				= _.defaultTo(object && object.IsRandom,			false);
			this.Created				= _.defaultTo(object && object.Created,				null);
			this.CreatedUser			= _.defaultTo(object && object.CreatedUser,			null);
			this.LastModified			= _.defaultTo(object && object.LastModified,		null);
			this.LastModifiedUser		= _.defaultTo(object && object.LastModified,		null);
			if (object && object.LanguageData)
				this.LanguageData			= _.mapValues(object.LanguageData, (data) => new EmailModuleLanguage(data));

			if (_.isNil(this.LanguageData))
				this.LanguageData = {};

		}
		//#endregion

		public		$type:					string;
		public		Name:					string;
		public		ModuleId:				number;
		public		ApplicationId:			number;
		public		ModuleTags:				StringDictionary<string>;
		public		IsTemplate:				boolean;
		public		BasedOnTemplate:		number;
		public		BasedOnCopy:			number;
		public		IsRandom:				boolean;
		public		Created:				Date;
		public		CreatedUser:			string;
		public		LastModified:			Date;
		public		LastModifiedUser:		string;
		public		LanguageData:			StringDictionary<EmailModuleLanguage>;

		//#region serialize
		public		serialize():			Module
		{
			let serial	= $.extend( { $type: this.$type }, this) as Module;
			serial['LanguageData'] 	= <any>_.mapValues(this.LanguageData, (data) => data.serialize());
			return serial;
		}
		//#endregion
		//#region moduleReference
		public		moduleReference():		ModuleReference
		{
			return new ModuleReference( { Type: this.$type.toSmallCase(), Name: this.Name, Referrence: this.ModuleId } );
		}
		//#endregion
		//#region legend
		public		legend():				string
		{
			return null;
		}
		//#endregion
		//#region	scanDefinitions
		public		scanDefinitions():	Array<string>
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
		//#region renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			return false;
		}
		//#endregion
		//#region multilingual
		/**
		Determines if the module supports multiple languages.
		*/
		public get multilingual(): boolean
		{
			return false;
		}
		//#endregion
		//#region visitComponents
		public *visitComponents(): 	Iterable<ModuleComponents.ModuleComponent>
		{
		}
		//#endregion

	}
	//#endregion

	/**
	 * 	Values in a Dictionary where each represents data for a single language
	 * defined in an EmailModule. Values are optional as they override the Application value.
	 * Languages defined in the Application.LanguageData are NOT required here.
	 */
	export class EmailModuleLanguage implements Definitions.DefinitionNameHost
	{
		constructor(object?: any)
		{
			this.FromField		= _.defaultTo(object && object.FromField,		new PromptLists.PromptList());
			this.FromField		= PromptLists.deserialize(this.FromField);
			this.FromDisplayName	= _.defaultTo(object && object.FromDisplayName,		new PromptLists.PromptList());
			this.FromDisplayName	= PromptLists.deserialize(this.FromDisplayName);
			this.SubjectLine	= _.defaultTo(object && object.SubjectLine,		new PromptLists.PromptList());
			this.SubjectLine	= PromptLists.deserialize(this.SubjectLine);
			this.Preheader	= _.defaultTo(object && object.Preheader,		new PromptLists.PromptList());
			this.Preheader	= PromptLists.deserialize(this.Preheader);

		}
		public		FromField:			PromptLists.PromptList;
		public		FromDisplayName:	PromptLists.PromptList;
		public		SubjectLine:		PromptLists.PromptList;
		public		Preheader:			PromptLists.PromptList;

		//#region serialize
		public		serialize():					Object
		{
			let serial				= {};
			serial['FromField']		= this.FromField.serialize();
			serial['FromDisplayName']	= this.FromDisplayName.serialize();
			serial['SubjectLine']	= this.SubjectLine.serialize();
			serial['Preheader']	= this.Preheader.serialize();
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
			return items;
		}
		//#endregion
		//#region renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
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
			return changed;
		}

	}
	//#region class FlowModule
	export class FlowModule			extends Module
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.$type					= FlowModule.$type;
			this.Components				= _.defaultTo(object && object.Components,	new Array<ModuleComponent>());

			this.Components				= _.map(this.Components, (component) => ModuleComponents.deserialize(component) );
		}
		//#endregion

		public		Components:				Array<ModuleComponent>;

		//#region override(Module) serialize
		public		serialize():			FlowModule
		{
			let serial	= super.serialize() as FlowModule;
			_.each(this.Components, (component, index) => serial.Components[index] = component.serialize());
			return serial;
		}
		//#endregion
		//#region override(Module) legend
		public		legend():				string
		{
			return 'Flow';
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return _.uniq(_.flatten(_.map(this.Components, (c) => c.scanDefinitions())));
		}
		//#endregion
		//#region visitComponents
		public *visitComponents(): 	Iterable<ModuleComponents.ModuleComponent>
		{
			for(var component of this.Components)
				yield* ModuleComponents.deserialize(component).visitComponents();
		}
		//#endregion

		static		$type:					string			= 'FlowModule';
	}
	//#endregion
	//#region class ComponentModule
	export abstract class ComponentModule	extends Module
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.Components				= _.defaultTo(object && object.Components,	<StringDictionary<Array<ModuleComponent>>>{});

			this.Components				= _.mapValues(this.Components, (components) => _.map(components, (component) => ModuleComponents.deserialize(component)));
		}
		//#endregion

		public		Components:				StringDictionary<Array<ModuleComponent>>;

		//#region override(Module) serialize
		public		serialize():			ComponentModule
		{
			let serial	= super.serialize() as ComponentModule;
			_.each(this.Components, (components, language) => _.each(components, (component, index) => serial.Components[language][index] = component.serialize()));
			return serial;
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return _.uniq(_.flatten(_.map(this.Components, (cs) => _.flatten(_.map(cs, (c) => c.scanDefinitions())))));
		}
		//#endregion
		//#region scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			return _.reduce(_.flatten(_.map(_.values(this.Components), (cs) => _.map(cs, (c) => c.scanLabels()))), _.assign);
		}
		//#endregion
		//#region multilingual
		public get multilingual(): boolean
		{
			return true;
		}
		//#endregion
		//#region visitComponents
		public *visitComponents(): 	Iterable<ModuleComponents.ModuleComponent>
		{
			for(var language in this.Components)
			{
				for(var component of this.Components[language])
					yield* ModuleComponents.deserialize(component).visitComponents();
			}
		}
		//#endregion

	}
	//#endregion
	//#region class VoiceModule
	export class VoiceModule				extends ComponentModule
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.VoiceTalents			=	_.defaultTo(object && object.VoiceTalents,		<StringDictionary<string>>{});
		}
		//#endregion

		public		VoiceTalents:			StringDictionary<string>;

		//#region override(ComponentModule) serialize
		public		serialize():			VoiceModule
		{
			return super.serialize() as VoiceModule;
		}
		//#endregion
	}
	//#endregion
	//#region class SpeechModule
	export class SpeechModule		extends VoiceModule
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.$type					=	SpeechModule.$type;
		}
		//#endregion

		//#region override(VoiceModule) serialize
		public		serialize():			SpeechModule
		{
			return super.serialize() as SpeechModule;
		}
		//#endregion
		//#region override(Module) legend
		public		legend():				string
		{
			return 'Speech';
		}
		//#endregion

		static		$type:					string			= 'SpeechModule';
	}
	//#endregion
	//#region class OutboundModule
	export class OutboundModule		extends VoiceModule
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.$type					= OutboundModule.$type;
			this.AnsweringMachine		= _.defaultTo(object && object.AnsweringMachine, <StringDictionary<Array<ModuleComponent>>>{});

			this.AnsweringMachine		= _.mapValues(this.AnsweringMachine, (components) => _.map(components, (component) => ModuleComponents.deserialize(component)));
			this.fixAnsweringMachine();
		}
		//#endregion

		public		AnsweringMachine:		StringDictionary<Array<ModuleComponent>>;

		//#region override(VoiceModule) serialize
		public		serialize():			OutboundModule
		{
			let serial	= super.serialize() as OutboundModule;
			_.each(this.AnsweringMachine, (components, language) => _.each(components, (component, index) => serial.AnsweringMachine[language][index] = component.serialize()));
			return serial;
		}
		//#endregion
		//#region override(Module) legend
		public		legend():				string
		{
			return 'Outbound';
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return	_.uniq
					(	_.concat
						(	super.scanDefinitions(),
							_.flatten(_.map(this.AnsweringMachine, (cs) => _.flatten(_.map(cs, (c) => c.scanDefinitions()))))
						)
					);
		}
		//#endregion
		//#region scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			return _.reduce
			(	_.concat
				(	_.flatten(_.map(_.values(this.Components), (cs) => _.map(cs, (c) => c.scanLabels()))),
					_.flatten(_.map(_.values(this.AnsweringMachine), (cs) => _.map(cs, (c) => c.scanLabels())))
				),
				 _.assign
			);
		}
		//#endregion
		//#region fixAnsweringMachine
		public fixAnsweringMachine(choiceLang? : string): void
		{
			let self = this;
			function fix(lang: string)
			{
				if (!self.AnsweringMachine)
					self.AnsweringMachine = {};
				if (self.AnsweringMachine[lang] === undefined)
					self.AnsweringMachine[lang] = [];
				if (self.AnsweringMachine[lang].length === 0)
				{
					let ms = new ModuleComponents.ModuleSelect();
					ms.Label = 'Answering Machine';
					ms.DefinitionName = 'User MessageCount';
					ms.InitialSequenceNumber = 0;
					ms.When = [];
					ms.When.push(new ModuleComponents.SelectConditionBlock());
					self.AnsweringMachine[lang].push(ms);
				}
			}

			if (choiceLang)
				fix(choiceLang);
			else
				for (let lang in this.AnsweringMachine)
					fix(lang);
		}
		//#endregion
		//#region visitComponents
		public *visitComponents(): 	Iterable<ModuleComponents.ModuleComponent>
		{
			yield* super.visitComponents();

			for(var language in this.AnsweringMachine)
			{
				for(var component of this.Components[language])
					yield* ModuleComponents.deserialize(component).visitComponents();
			}
		}
		//#endregion

		static		$type:					string			= 'OutboundModule';
	}
	//#endregion
	//#region class InboundModule
	export class InboundModule		extends VoiceModule
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.$type					= InboundModule.$type;
			this.EndOfCampaignMessage	= _.defaultTo(object && object.EndOfCampaignMessage,	<StringDictionary<Array<ModuleComponent>>>{});

			this.EndOfCampaignMessage	= _.mapValues(this.EndOfCampaignMessage, (components) => _.map(components, (component) => ModuleComponents.deserialize(component)));
		}
		//#endregion

		public		EndOfCampaignMessage:	{ [language: string]: ModuleComponent[] };

		//#region override(VoiceModule) serialize
		public		serialize():			InboundModule
		{
			let serial	= super.serialize() as InboundModule;
			_.each(this.EndOfCampaignMessage, (components, language) => _.each(components, (component, index) => serial.EndOfCampaignMessage[language][index] = component.serialize()));
			return serial;
		}
		//#endregion
		//#region override(Module) legend
		public		legend():				string
		{
			return 'Inbound';
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return	_.uniq
					(	_.concat
						(	super.scanDefinitions(),
							_.flatten(_.map(this.EndOfCampaignMessage, (cs) => _.flatten(_.map(cs, (c) => c.scanDefinitions()))))
						)
					);
		}
		//#endregion
		//#region scanLabels
		public		scanLabels(): StringDictionary<string>
		{
			return _.reduce
			(	_.concat
				(	_.flatten(_.map(_.values(this.Components), (cs) => _.map(cs, (c) => c.scanLabels()))),
					_.flatten(_.map(_.values(this.EndOfCampaignMessage), (cs) => _.map(cs, (c) => c.scanLabels())))
				),
				 _.assign
			);
		}
		//#endregion
		//#region visitComponents
		public *visitComponents(): 	Iterable<ModuleComponents.ModuleComponent>
		{
			yield* super.visitComponents();

			for(var language in this.EndOfCampaignMessage)
			{
				for(var component of this.Components[language])
					yield* ModuleComponents.deserialize(component).visitComponents();
			}
		}
		//#endregion

		static		$type:					string			= 'InboundModule';
	}
	//#endregion
	//#region class SmsModule
	export class SmsModule			extends ComponentModule
	{
		//#region construction
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.$type					=	SmsModule.$type;
		}
		//#endregion

		//#region override(ComponentModule) serialize
		public		serialize():			SmsModule
		{
			return super.serialize() as SmsModule;
		}
		//#endregion
		//#region override(Module) legend
		public		legend():				string
		{
			return 'SMS';
		}
		//#endregion

		static		$type:					string			= 'SmsModule';
	}
	//#endregion

	export declare type HTML = string;

	//#region class EmailModule
	export class EmailModule		extends Module
	{
		//#region constructor
		constructor()
		constructor(applicationID: number)
		constructor(object: any)
		constructor(object?: any)
		{
			super(object);

			this.$type					=	EmailModule.$type;
			this.HtmlContent			= _.defaultTo(object && object.HtmlContent,		<StringDictionary<HTML>>{});
		}
		//#endregion

		public		HtmlContent:			StringDictionary<HTML>;

		//#region override(Module) serialize
		public		serialize():			EmailModule
		{
			return super.serialize() as EmailModule;
		}
		//#endregion
		//#region override(Module) legend
		public		legend():				string
		{
			return 'Email';
		}
		//#endregion

		static		$type:					string			= 'EmailModule';

		public get multilingual(): boolean
		{
			return true;
		}

		//#region	scanDefinitions
		public		scanDefinitions():	Array<string>
		{
			let items = [];
			for (let key in this.LanguageData)
				items = items.concat(this.LanguageData[key].scanDefinitions());
			return items;
		}
		//#endregion
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			for (let key in this.LanguageData)
				if (this.LanguageData[key].renameDefinition(originalName, newName))
					changed = true;
			return changed;
		}

	}
	//#endregion

	//#region deserialize
	export function deserialize(object: any): Module
	{
		if(object)
		{
			if(object instanceof Module)
				return object;
			else
			switch(object.$type)
			{
				case FlowModule.$type:		return new FlowModule(object);
				case InboundModule.$type:	return new InboundModule(object);
				case OutboundModule.$type:	return new OutboundModule(object);
				case SpeechModule.$type:	return new SpeechModule(object);
				case EmailModule.$type:		return new EmailModule(object);
				case SmsModule.$type:		return new SmsModule(object);
				default:					throw new Error('Unknown module type "' + object.$type + '"');
			}
		}
		else
			return null;
	}
	//#endregion

	//#region Service
	export namespace Service
	{
		//#region nextID
		export function nextID()
		{
			return Ajax<number>('Modules', 'NextID');
		}
		//#endregion
		//#region load
		export function load(moduleID: number)
		{
			return $.Deferred<Modules.Module>(function(defer)
			{
				Ajax<any>('Modules', 'Load', { id: moduleID })
				.done
				(	function(module)
					{
						if(module)
							defer.resolve(deserialize(module));
						else
							defer.resolve(null);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region loadMultiple
		export function loadMultiple(moduleIDs: number[])
		{
			return $.Deferred<{ [ID: number]: Modules.Module }>(function(defer)
			{
				Ajax<{ [ID: number]: string }>('Modules', 'LoadMultiple', { ids: moduleIDs })
				.done
				(	function(modules)
					{
						let	result	= <{ [ID: number]: Modules.Module }>{};

						_.each
						(	modules,
							(module, key) => result[key] = deserialize(JSON.parse(module))
						);

						defer.resolve(result);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region destroy
		export function remove(moduleID: number)
		{
			return Ajax<void>('Modules', 'Delete', { id: moduleID });
		}
		//#endregion
		//#region labels
		export function labels(moduleID: number)
		{
			return Ajax<string[]>('Modules', 'Labels', { id: moduleID });
		}
		//#endregion
		//#region uniqueNames
		export function uniqueNames()
		{
			return Ajax<string[]>('Modules', 'UniqueNames');
		}
		//#endregion
		//#region uniqueTags
		export function uniqueTags()
		{
			return Ajax< { [key: string]: string[] }>('Modules', 'UniqueTags');
		}
		//#endregion
		//#region importScript
		export interface ModuleResults
		{
			OK:							boolean;
			Error:						string;
			Line:						number;
			Position:					number;
			Warnings:					string[];
			Module:						Module;
			NewDefinitions:				Definitions.Definition[];
			NewLabels:					StringDictionary<string>;
		}

		export function importScript(moduleName: string, script: string, application: Applications.Application)
		{
			return $.Deferred<ModuleResults>(function(defer)
			{
				Ajax<any>('Modules', 'ImportScript', { moduleName: moduleName, script: script, applicationJSON: JSON.stringify(application.serialize()) })
				.done
				(	function(response)
					{
						let	result				= <ModuleResults>{};
						result.OK				= response.OK;
						result.Error			= response.Error;
						result.Line				= response.Line;
						result.Position			= response.Position;
						result.Warnings			= response.Warnings;
						result.Module			= deserialize(response.Module);
						result.NewDefinitions	= [];
						result.NewLabels		= response.NewLabels;

						_.each(response.NewDefinitions, (definition) => result.NewDefinitions.push(Definitions.deserialize(definition)));

						defer.resolve(result);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region search
		interface ModuleSearchResults
		{
			Directory:					string;
			CustomerID:					number;
			CustomerName:				string;
			ProgramID:					number;
			ProgramName:				string;
			ApplicationID:				number;
			ApplicationName:			string;
			ModuleID:					number;
			ModuleName:					string;
		}

		export function search(criteria: Conditions.Condition)
		{
			return Ajax<ModuleSearchResults[]>('Modules', 'Search', { criteriaJSON: JSON.stringify(criteria) });
		}
		//#endregion

		//#emailpreview
		export interface HtmlErrorDetails
		{
			Source: string,
			ErrorMessage: string,
			Data: StringDictionary<string>
		}
		export class EmailMessage
		{
			public From: string;
			public Subject: string;
			public BodyAsHtml: string;
			public BodyAsPlainText: string;
			public Errors: HtmlErrorDetails[];
		}
		/**
		 * Email preview requests a single module to preview. Includes the "profile" of definition names and values supplied by the user.
		 * @param applicationId
		 * @param moduleId
		 * @param languageCode
		 * @param profile
		 */
		export function emailPreview(completeApplication: Applications.CompleteApplication, moduleId: number, languageCode: string, profile: StringDictionary<string>)
		{
			return $.Deferred<EmailMessage>(function(defer)
			{
				Ajax<any>('Modules', 'EmailPreview', { args: { CompleteApplicationAsJson: JSON.stringify(completeApplication), ModuleId: moduleId, LanguageCode: languageCode, DefinitionsProfileAsJson: JSON.stringify(profile) }})
				.done
				(	function(response)
					{
						let	result	= new EmailMessage();
						result.From = response.From;
						result.Subject = response.Subject;
						result.BodyAsHtml = response.BodyAsHtml;
						result.BodyAsPlainText = response.BodyAsPlainText;
						result.Errors = response.Errors;

						defer.resolve(result);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
	}
	//#endregion
}
