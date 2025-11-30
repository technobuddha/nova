//#region namespace Fragment
namespace Fragments
{
	//#region class Fragment
	export class	Fragment implements Definitions.DefinitionNameHost
	{
		constructor(object?: any)
		{
		}

		public		$type:					string;

		public		widget(option?: any):	JQuery
		{
			return null;
		}
		//#region text
		public		text():					string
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

	}
	//#endregion
	//#region class DefinitionFragment
	export class	DefinitionFragment		extends Fragment implements Functions.IFunctionContainer
	{
		constructor(object?: any)
		{
			super(object);

			this.$type				= DefinitionFragment.$type;
			this.Definition			= _.defaultTo(object && object.Definition,	String.empty);
			this.SpokenAs			= _.defaultTo(object && object.SpokenAs,	null);
			this.Functions			= _.defaultTo(object && object.Functions,	null);

			if(!_.isNil(this.Functions))
				this.Functions	= Functions.arrayToFunctions(this.Functions);
		}

		public		Definition:				string;
		public		SpokenAs:				Definitions.SpokenAs;
		public		Functions:				Functions.Function[];

		public		widget(options?: any):	JQuery
		{
			return $('<span>').definitionFragment(options).val(this);
		}
		//#region override(Fragment) text
		public		text(): string
		{
			return `[${this.Definition}]`;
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
			if (this.Definition && (this.Definition === originalName))
			{
				this.Definition = newName;
				changed = true;
			}
			return changed;
		}
		//#endregion

		static		$type:					string	= 'DefinitionFragment';
	}
	//#endregion
	//#region class TextFragment
	export class	TextFragment			extends Fragment
	{
		constructor(object?: any)
		{
			super(object);

			this.$type				= TextFragment.$type;
			this.Text				= _.defaultTo(object && object.Text,		String.empty);
		}

		public		Text:					string;

		public		widget(options?: any):	JQuery
		{
			return $('<span>').textFragment(options).val(this);
		}
		//#region override(Fragment) text
		public		text(): string
		{
			return this.Text;
		}
		//#endregion

		static		$type:					string	= 'TextFragment';
	}
	//#endregion
	//#region deserialize
	export function deserialize(object: any): Fragment
	{
		switch(object.$type)
		{
			case DefinitionFragment.$type:	return new DefinitionFragment(object);
			case TextFragment.$type:		return new TextFragment(object);
			default:						throw new Error('Unknown Fragment $type "' + object.$type + '"');
		}
	}
	//#endregion
}
//#endregion