namespace Prompts
{
	const	_dpDefaultTitle			= 'Select the Definition.';
	const	_dpDefaultLabel			= 'Definition';
	const	_dpDefaultPlaceholder	= 'Definition';

	//#region class PromptBinding
	export interface	PromptBinding
	{
		PromptText:			string;
		BoundAudioPrompt:	string;
	}
	//#endregion
	//#region BindingState
	type		BindingState	= 'unbound'
								| 'partially'
								| 'bound'
								;
	//#endregion

	//#region class Prompt
	export abstract class Prompt implements Definitions.DefinitionNameHost
	{
		constructor(object?: any)
		{
		}

		public		$type:					string;

		//#region serialize
		public		serialize(): Prompt
		{
			return $.extend( { $type: this.$type }, this) as Prompt;
		}
		//#endregion
		//#region widget
		public		widget(options?: any):	JQuery
		{
			return null;
		}
		//#endregion
		//#region unbind
		public		unbind(): Prompt
		{
			return this;
		}
		//#endregion
		//#region text
		public		getText(): string
		{
			return String.empty;
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return [];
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
		//#region validate
		/**
		 * Determines if the underlying data is valid.
		 * Returns an error message for the first error found and null if it is valid.
		 * @param application
		 */
		public validate(application: Applications.Application): string
		{
			return null;
		}
		//#endregion

	}
	//#endregion
	//#region class UnmarkedPrompt
	export abstract class	UnmarkedPrompt			extends Prompt
	{
		constructor(object?: any)
		{
			super(object);
		}
	}
	//#endregion
	//#region class DynamicPrompt
	export class	DynamicPrompt			extends UnmarkedPrompt implements Functions.IFunctionContainer
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					=	DynamicPrompt.$type;
			this.Definition				= _.defaultTo(object && object.Definition,	String.empty);
			this.SpokenAs				= _.defaultTo(object && object.SpokenAs,	null);
			this.Functions				= _.defaultTo(object && object.Functions,	null);

			if(this.Functions)
				this.Functions	= Functions.arrayToFunctions(this.Functions);
		}

		public		Definition:				string;
		public		SpokenAs:				Definitions.SpokenAs;
		public		Functions:				Functions.Function[];

		//#region override(Prompt) serialize
		public		serialize(): DynamicPrompt
		{
			return super.serialize() as DynamicPrompt;
		}
		//#endregion
		//#region override(Prompt) widget
		public		widget(options?: any):	JQuery
		{
			return $('<span>').dynamicPrompt($.extend({ title: _dpDefaultTitle, label: _dpDefaultLabel, placeholder: _dpDefaultPlaceholder }, options)).val(this);
		}
		//#endregion
		//#region override(Prompt) text
		public		getText(): string
		{
			return	this.Definition === String.empty
					?	String.empty
					:	(!_.isNil(this.Functions) && this.Functions.length > 0) || !_.isNil(this.SpokenAs)
						?	`[${this.Definition}⦕${JSON.stringify({ SpokenAs: this.SpokenAs, Functions: this.Functions })}⦖]`
						:	`[${this.Definition}]`;
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return [ this.Definition.toLowerCase() ];
		}
		//#endregion
		//#region renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			if (this.Definition === originalName)
			{
				this.Definition = newName;
				changed = true;
			}
			return changed;
		}
		//#endregion
		//#region validate
		public validate(application: Applications.Application): string
		{
			let msg = super.validate(application);
			if (msg)
				return msg;
			return Definitions.validate(this.Definition, application, true);
		}
		//#endregion

		static		$type:					string			= 'DynamicPrompt';
		static		fromText(text: string):	DynamicPrompt
		{
			let spokenAs:	Definitions.SpokenAs	= null;
			let functions:	Functions.Function[]	= null;

			if(text.includes('⦕') && text.includes('⦖'))
			{
				let pos1	= text.indexOf('⦕');
				let pos2	= text.indexOf('⦖');
				let json	= JSON.parse(text.slice(pos1+1, pos2));
				spokenAs	= json.SpokenAs;
				functions	= json.Functions;
				text		= text.slice(0, pos1) + text.slice(pos2+1);
			}

			return new DynamicPrompt({ Definition: text, SpokenAs: spokenAs, Functions: functions });
		}
	}
	//#endregion
	//#region class StaticPrompt
	export class	StaticPrompt			extends UnmarkedPrompt
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= StaticPrompt.$type;
			this.Text					= _.defaultTo(object && object.Text,		String.empty);
		}

		public		Text:					string;

		//#region override(Prompt) serialize
		public		serialize(): StaticPrompt
		{
			return super.serialize() as StaticPrompt;
		}
		//#endregion
		//#region override(Prompt) widget
		public		widget(options?: any): JQuery
		{
			return $('<span>').staticPrompt(options).val(this);
		}
		//#endregion
		//#region override(Prompt) text
		public		getText(): string
		{
			return this.Text;
		}
		//#endregion

		static		$type:					string			= 'StaticPrompt';
		static		fromText(text:string):	StaticPrompt
		{
			return new StaticPrompt({ Text: text });
		}
	}
	//#endregion
	//#region class LineBreak
	export class	LineBreak				extends UnmarkedPrompt
	{
		constructor(object?: any)
		{
			super(object);

			this.$type						= LineBreak.$type;
		}

		//#region override(Prompt) serialize
		public		serialize(): LineBreak
		{
			return super.serialize() as LineBreak;
		}
		//#endregion
		//#region override(Prompt) widget
		public		widget(options?: any): JQuery
		{
			return $('<span>').lineBreak();
		}
		//#endregion
		//#region override(Prompt) text
		public		getText(): string
		{
			return '¶';
		}
		//#endregion

		static			$type:			string			= 'LineBreak';
	}
	//#endregion
	//#region class Separator
	export class	Separator				extends UnmarkedPrompt
	{
		constructor(object?: any)
		{
			super(object);
		}

		//#region override(Prompt) serialize
		public		serialize(): LineBreak
		{
			throw new Error('separator is not serializable');
		}
		//#endregion
		//#region override(Prompt) widget
		public		widget(options?: any): JQuery
		{
			return $('<span>').separator();
		}
		//#endregion
		//#region override(Prompt) text
		public		getText(): string
		{
			return '';
		}
		//#endregion
	}
	//#endregion
	//#region class MarkedPrompt
	export abstract class	MarkedPrompt			extends Prompt
	{
		constructor(object?: any)
		{
			super(object);
		}
	}
	//#endregion
	//#region class MarkedPromptComposite
	export abstract class	MarkedPromptComposite	extends MarkedPrompt
	{
		constructor(object?: any)
		{
			super(object);

			this.Fragments			= _.defaultTo(object && object.Fragments,	new Array<Fragments.Fragment>());

			this.Fragments			= _.map(this.Fragments, (fragment) => Fragments.deserialize(fragment));
		}

		public		Fragments:			Array<Fragments.Fragment>;

		//#region override(Prompt) text
		public		getText(): string
		{
			return _.map(this.Fragments, (f) => f.text()).join(String.empty);
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return _.uniq(_.flatten(_.map(this.Fragments, (f) => f.scanDefinitions())));
		}
		//#endregion
		//#region renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			for (let i = 0; i < this.Fragments.length; i++)
				if (this.Fragments[i].renameDefinition(originalName, newName))
					changed = true;
			return changed;
		}
		//#endregion

	}
	//#endregion
	//#region class MarkedPromptBindable
	export abstract class	MarkedPromptBindable	extends MarkedPromptComposite
	{
		constructor(object?: any)
		{
			super(object);

			this.Bindings			= _.defaultTo(object && object.Bindings,		<StringDictionary<PromptBinding>>{});
			this.VoiceTalent		= _.defaultTo(object && object.VoiceTalent,		null);
			this.Tags				= _.defaultTo(object && object.Tags,			new Array<string>());
		}

		public		Bindings:			StringDictionary<PromptBinding>;
		public		VoiceTalent:		string;
		public		Tags:				Array<string>;

		//#region override(Prompt) unbind
		public		unbind()
		{
			_.each
			(	this.Bindings,
				function(binding)
				{
					binding.BoundAudioPrompt	= null;
				}
			);

			return this;
		}
		//#endregion
		//#region bindingState
		public		bindingState(): BindingState
		{
			let bound = 0;
			let total = 0;

			_.each(this.Bindings, (item) => { ++total; if(item.BoundAudioPrompt) ++bound; } );

			if(total > 0)
			{
				if(bound === total)	return 'bound';
				else
				if(bound >  0)		return 'partially';
				else
									return 'unbound';
			}
			else
				return null;
		}
		//#endregion
	}
	//#endregion
	//#region class MarkedSpokenPrompt
	export class	MarkedSpokenPrompt		extends MarkedPromptComposite
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					=	MarkedSpokenPrompt.$type;
		}

		//#region override(Prompt) widget
		public		widget(options?: any)
		{
			return $('<span>').markedSpokenPrompt(options).val(this);
		}
		//#endregion

		static		$type:				string			= 'MarkedSpokenPrompt';
	}
	//#endregion
	//#region class MarkedStaticPrompt
	export class	MarkedStaticPrompt		extends MarkedPromptBindable
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					=	MarkedStaticPrompt.$type;
		}

		//#region overrride(Prompt) widget
		public		widget(options?: any):	JQuery
		{
			return $('<span>').markedStaticPrompt(options).val(this);
		}
		//#endregion

		static		$type:				string			= 'MarkedStaticPrompt';
	}
	//#endregion
	//#region class MarkedVariablePrompt
	export class	MarkedVariablePrompt	extends MarkedPromptBindable
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= MarkedVariablePrompt.$type;
			this.Variables				= _.defaultTo(object && object.Variables,	new Array<string>());
		}

		public		Variables:				Array<string>;

		//#region overrride(Prompt) widget
		public		widget(options?: any):	JQuery
		{
			return $('<span>').markedVariablePrompt(options).val(this);
		}
		//#endregion

		static		$type:					string			= 'MarkedVariablePrompt';
	}
	//#endregion
	//#region class MarkedNonSpokenPrompt
	export class	MarkedNonSpokenPrompt	extends MarkedPrompt
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= MarkedNonSpokenPrompt.$type;
			this.Text					= _.defaultTo(object && object.Text,	String.empty);
		}

		public		Text:					string;

		public		widget(options?: any):	JQuery
		{
			return $('<span>').markedNonSpokenPrompt(options).val(this);
		}
		//#region override(Prompt) text
		public		getText():					string
		{
			return this.Text;
		}
		//#endregion

		static		$type:					string			= 'MarkedNonSpokenPrompt';
	}
	//#endregion
	//#region class MarkedLineBreak
	export class	MarkedLineBreak			extends MarkedPrompt
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= MarkedLineBreak.$type;
		}

		//#region override(Prompt) widget
		public		widget(options?: any): JQuery
		{
			return $('<span>').markedLineBreak(options).val(this);
		}
		//#endregion
		//#region override(Prompt) text
		public		getText(): string
		{
			return '¶';
		}
		//#endregion

		static		$type:				string			= 'MarkedLineBreak';
	}
	//#endregion

	//#region deserialize
	export function deserialize(object: any): Prompt
	{
		if(object)
		{
			if(object instanceof Prompt)
				return object;
			else
			{
				switch(object.$type)
				{
					case DynamicPrompt.$type:			return new DynamicPrompt(object);
					case StaticPrompt.$type:			return new StaticPrompt(object);
					case LineBreak.$type:				return new LineBreak(object);
					case MarkedSpokenPrompt.$type:		return new MarkedSpokenPrompt(object);
					case MarkedStaticPrompt.$type:		return new MarkedStaticPrompt(object);
					case MarkedVariablePrompt.$type:	return new MarkedVariablePrompt(object);
					case MarkedNonSpokenPrompt.$type:	return new MarkedNonSpokenPrompt(object);
					case MarkedLineBreak.$type:			return new MarkedLineBreak(object);
					default:							throw new Error(`Unknown Prompt $type "${object.$type}"`);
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
		//#region markPrompt
		export function markPrompt(promptList: PromptLists.PromptList, application: Applications.Application)
		{
			return $.Deferred<PromptLists.PromptList>(function(defer)
			{
				Ajax<PromptLists.PromptList>
				(	'Prompts',
					'MarkPrompt',
					{ promptListJSON: JSON.stringify(promptList.serialize()), applicationJSON: JSON.stringify(application.serialize()) }
				)
				.done
				(	function(pl)
					{
						defer.resolve(PromptLists.deserialize(pl));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region unmarkPrompt
		export function unmarkPrompt(promptList: PromptLists.PromptList)
		{
			return $.Deferred<PromptLists.PromptList>(function(defer)
			{
				Ajax<PromptLists.PromptList>
				(	'Prompts',
					'UnmarkPrompt',
					{ promptListJSON: JSON.stringify(promptList.serialize()) }
				)
				.done
				(	function(pl)
					{
						defer.resolve(PromptLists.deserialize(pl));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region autoBind
		interface BindingResults
		{
			MarkedPrompt:				Prompt;
			Bound:						number;
			NotBound:					number;
		}

		export function autoBind(prompt: Prompt, voiceTalent: string)
		{
			return $.Deferred<BindingResults>(function(defer)
			{
				Ajax<BindingResults>
				(	'Prompts',
					'AutoBind',
					{ markedPromptJSON: JSON.stringify(prompt.serialize()), voiceTalent: voiceTalent }
				)
				.done
				(	function(bindingResults)
					{
						bindingResults.MarkedPrompt	= Prompts.deserialize(bindingResults.MarkedPrompt);
						defer.resolve(bindingResults);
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
