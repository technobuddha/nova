namespace Grammars
{
	let _names:							string[]										= [];
	let _semantics:						StringDictionary<StringDictionary<string[]>>	= {};

	export type OutreachType			=	'Speech'
										|	'SMS'
										;

	export type GrammarDefinitionType	=	'Template'
										|	'Mappings'
										;

	export class GrammarDefinition
	{
		constructor(object?: any)
		{
			this.$type						= GrammarDefinition.$type;
			this.Name						= _.defaultTo(object && object.Name,					null);
			this.Text						= _.defaultTo(object && object.Text,					null);
			this.GrammarDefinitionType 		= _.defaultTo(object && object.GrammarDefinitionType,	<GrammarDefinitionType>	'Mappings');
			this.OutreachType				= _.defaultTo(object && object.OutreachType,			<OutreachType>			'Speech');
			this.Language					= _.defaultTo(object && object.Language,				null);
		}

		public		$type:					string;
		public		Name:					string;
		public		Text:					string;
		public		GrammarDefinitionType:	GrammarDefinitionType;
		public		OutreachType:			OutreachType;
		public		Language:				string;

		static		$type:					string		= 'GrammarDefinition';
		static		deserialize(object: GrammarDefinition): GrammarDefinition
		{
			switch(object && object.$type)
			{
				case GrammarDefinition.$type:		return new GrammarDefinition(object);
				default:							throw new TypeError(`GrammarDefinition $type "${object && object.$type}" not recognized.`);
			}
		}
	}

	export class GrammarRule
	{
		constructor(object?: any)
		{
			this.$type						= GrammarRule.$type;
			this.Name						= _.defaultTo(object && object.Name,		null);
			this.Language					= _.defaultTo(object && object.Language,	String.empty);
			this.Label						= _.defaultTo(object && object.Label,		null);
			this.Semantics					= _.defaultTo(object && object.Semantics,	[]);
			this.Regex						= _.defaultTo(object && object.Semantics,	null);
		}

		public		$type:					string;
		public		Name:					string;
		public		Language:				string;
		public		Label:					string;
		public		Semantics:				string[];
		public		Regex:					string;

		static		$type:					'GrammarRule';
		static		deserialize(object: GrammarRule)
		{
			switch(object && object.$type)
			{
				case GrammarRule.$type:		return new GrammarRule(object);
				default:					throw new TypeError(`GrammarRule $type "${object && object.$type}" not recognized.`);
			}
		}
	}

	export const definitionTypes	=
	<StringDictionary<string>>
	{
		Template:		'Template',
		Mappings:		'Mappings'
	}

	export const outreachTypes		=
	<StringDictionary<string>>
	{
		Speech:			'Speech',
		SMS:			'SMS'
	}

	export declare const semantics:	StringDictionary<string[]>;
	Object.defineProperty(Grammars, 'semantics',	{ get: function() { return _semantics; }		});

	export declare const names:		string[];
	Object.defineProperty(Grammars, 'names',		{ get: function() { return _names; }			});


	export function initialize(callback?)
	{
		Service.all()
		.done
		(	function(grammarCompilation)
			{
				grammarCompilation.Grammars	= _.map
				(	grammarCompilation.Grammars,
					function(g)
					{
						return g.compressWhitespace().trim().split(String.space).removeAllValues('DEFAULT').join(String.space);
					}
				);

				_names			= grammarCompilation.Grammars.sort();
				_semantics		= {};
				_.each
				(	grammarCompilation.Semantics,
					function(languageList, outreachType)
					{
						if(!(outreachType in _semantics))
							_semantics[outreachType] = {};

						_.each
						(	languageList,
							function(semanticList, languageCode)
							{
								_semantics[outreachType][languageCode] = _.map(semanticList, (list) => list.join(' ')).sort
								(	function(a, b)
									{
										let ayn = a.includes('YES NO');
										let byn = b.includes('YES NO');

										return ayn && !byn ? -1 : byn && !ayn ? 1 : a.localeCompare(b);
									}
								);
							}
						);
					}
				);

				$('.grammarsSheet').grammarsSheet('refresh', _names);
				if(callback) callback();
			}
		);
	}

	export namespace Service
	{
		interface GrammarCompilation
		{
			$type:				'GrammarCompilation';
			Grammars:			string[];
			Semantics:			StringDictionary<StringDictionary<string[][]>>;
			Rules:				StringDictionary<GrammarRule[]>;
		}

		export function all():	JQueryPromise<GrammarCompilation>
		{
			return Ajax<GrammarCompilation>('Grammars', 'All');
		}

		export function get(name: string):	JQueryPromise<GrammarDefinition>
		{
			return $.Deferred<GrammarDefinition>(function(defer)
			{
				Ajax<GrammarDefinition>('Grammars', 'Get', { name:	name })
				.done
				(	function(grammarDefinition)
					{
						defer.resolve( GrammarDefinition.deserialize(grammarDefinition) );
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function del(name: string): JQueryPromise<void>
		{
			return $.Deferred<void>(function(defer)
			{
				Ajax<void>('Grammars', 'Del', { name: name } )
				.done
				(	function()
					{
						Grammars.initialize();
						defer.resolve();
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function set(grammarDefinition: GrammarDefinition, original: string):	JQueryPromise<void>
		{
			return $.Deferred<void>(function(defer)
			{
				Ajax<void>
				(	'Grammars',
					'Set',
					{
						original:				original,
						name:					grammarDefinition.Name,
						outreachType:			grammarDefinition.OutreachType,
						grammarDefinitionType:	grammarDefinition.GrammarDefinitionType,
						language:				grammarDefinition.Language,
						text:					grammarDefinition.Text
					}
				)
				.done
				(	function()
					{
						Grammars.initialize();

						defer.resolve();
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
	}
}
