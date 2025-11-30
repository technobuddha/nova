namespace Languages
{
	let _data:		Language[]								= [];
	let _get:		StringDictionary<Language>				= {};
	let _select:	StringDictionary<string>				= {};

	//#region export class Language
	export class Language
	{
		constructor(object?: any)
		{
			this.$type						= Language.$type;
			this.Code						= _.defaultTo(object && object.Code,			String.empty);
			this.Name						= _.defaultTo(object && object.Name,			String.empty);
			this.Locale						= _.defaultTo(object && object.Locale,			String.empty);
			this.Translations				= _.defaultTo(object && object.Translations,	{} as StringDictionary<string>);
		}

		public		$type:					string;
		public		Code:					string;
		public		Name:					string;
		public		Locale:					string;
		public		Translations:			StringDictionary<string>;

		public		Translate(phrase: string): string
		{
			var key	= phrase.toLowerCase();
			if(this.Translations && (key in this.Translations))
				return this.Translations[key].matchCase(phrase);
			else
				return phrase;
		}

		static		$type:					string		= 'Language';
	}
	//#endregion
	//#region export function deserialize
	export function deserialize(object: Language): Language
	{
		switch(object && object.$type)
		{
			case Language.$type:		return new Language(object);
			default:					throw new TypeError(`Language $type "${object && object.$type}" unrecognized.`);
		}
	}
	//#endregion
	//#region export get data()
	export declare let data:	Language[];
	Object.defineProperty(Languages, 'data',	{ get: function() { return _data; }				});
	//#endregion
	//#region select
	export declare let select:	StringDictionary<string>;
	Object.defineProperty(Languages, 'select',	{ get: function() { return _select; }			});
	//#endregion
	//#region length
	export declare let length:	number;
	Object.defineProperty(Languages, 'length',	{ get: function() { return _data.length; }		});
	//#endregion
	//#region standardPhrases
	export const standardPhrases = [ 'and', 'or', 'pardon me', 'please say' ];
	//#endregion
	//#region export function initialize
	export function initialize(callback?: () => void): void
	{
		Service.get()
		.done
		(	function(languages)
			{
				_data	= _.sortBy(languages,	 (language) => language.Name.toLocaleLowerCase() );
				_get	= _.keyBy(_data,		'Code');
				_select	=  _.mapValues(_get,	(language) => language.Name);
				if(callback) callback();
			}
		);
	}
	//#endregion
	//#region export function get
	export function get(code): Language
	{
		return _get[code] || new Language( { Code: code, Name: name });
	}
	//#endregion
	//#region has
	export function has(code)
	{
		return (code in _get);
	}
	//#endregion
	//#region export namespace Service
	export namespace Service
	{
		export function get(): JQueryPromise<Language[]>
		{
			return $.Deferred<Language[]>(function(defer)
			{
				Ajax<Language[]>('Languages', 'Get')
				.done
				(	function(languages)
					{
						defer.resolve( _.map(languages, (language) => deserialize(language)) );
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function save(languages: Language[]): JQueryPromise<void>
		{
			return $.Deferred<void>(function(defer)
			{
				Ajax<void>('Languages', 'Save', { languages: JSON.stringify(languages) })
				.done
				(	function()
					{
						Languages.initialize(() => defer.resolve());
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
	}
	//#endregion
}
