namespace VoiceTalents
{
	let _data:		VoiceTalent[]							= [];
	let _get:		StringDictionary<VoiceTalent>			= {};
	let _select:	StringDictionary<string>				= {};

	//#region export class VoiceTalent
	export class VoiceTalent
	{
		constructor(object? : any)
		{
			this.$type						= VoiceTalent.$type;
			this.Name						= _.defaultTo(object && object.Name,		String.empty);
			this.Gender						= _.defaultTo(object && object.Gender,		String.empty);
			this.Language					= _.defaultTo(object && object.Language,	String.empty);
		}

		public		$type:					string;
		public		Name:					string;
		public		Gender:					string;
		public		Language:				string;

		static		$type:					string			= 'VoiceTalent';
	}
	//#endregion
	//#region export function deserialize
	export function deserialize(object: VoiceTalent): VoiceTalent
	{
		switch(object && object.$type)
		{
			case VoiceTalent.$type:		return new VoiceTalent(object);
			default:					throw new TypeError(`VoiceTalent $type "${object && object.$type}" unrecognized.`);
		}
	}
	//#endregion

	//#region data
	export declare const data:		VoiceTalent[];
	Object.defineProperty(VoiceTalents, 'data',		{ get: function() { return _data; }			});
	//#endregion
	//#region select
	export declare const select:	StringDictionary<string>;
	Object.defineProperty(VoiceTalents, 'select',	{ get: function() { return _select; }		});
	//#endregion
	//#region length
	export declare const length:	number;
	Object.defineProperty(VoiceTalents, 'length',	{ get: function() { return _data.length; }	});
	//#endregion
	//#region load
	export function initialize(callback?: () => void): void
	{
		Service.get()
		.done
		(	function(voiceTalents)
			{
				_data	= _.sortBy(voiceTalents, (voiceTalent) => voiceTalent.Name.toLowerCase() );
				_get	= _.keyBy(_data,		(v) => v.Name.toLowerCase());
				_select	= _.fromPairs(_.map(_data, (v) => [ v.Name, `${v.Name} (${Genders.get(v.Gender).Name} - ${Languages.get(v.Language).Name})` ]));
				if(callback) callback();
			}
		);
	}
	//#endregion
	//#region get
	export function get(code)
	{
		return _.defaultTo(_get[_.defaultTo(code, String.empty).toLowerCase()], new VoiceTalent());
	}
	//#endregion
	//#region has
	export function has(code)
	{
		return _.defaultTo(code, String.empty).toLowerCase() in _get;
	}
	//#endregion

	//#region selectLanguage
	export function selectLanguage(language):	StringDictionary<string>
	{
		return _.mapValues(_.keyBy(_.filter(_data, { Language: language }), 'Name'), (voiceTalent) => voiceTalent.Name);
	}
	//#endregion
	//#region export namespace Service
	export namespace Service
	{
		export function get():	JQueryPromise<VoiceTalent[]>
		{
			return $.Deferred<VoiceTalent[]>(function(defer)
			{
				Ajax<VoiceTalent[]>('VoiceTalents', 'Get')
				.done
				(	function(voiceTalents)
					{
						defer.resolve( _.map(voiceTalents, (voiceTalent) => deserialize(voiceTalent)) );
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function save(voiceTalents: VoiceTalent[]): JQueryPromise<void>
		{
			return $.Deferred<void>(function(defer)
			{
				Ajax<void>('VoiceTalents', 'Save', { VoiceTalents: voiceTalents })
				.done
				(	function()
					{
						VoiceTalents.initialize();
						defer.resolve();
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
	}
	//#endregion

}
