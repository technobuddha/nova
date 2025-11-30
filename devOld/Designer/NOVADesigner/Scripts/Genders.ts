namespace Genders
{
	//#region _data
	let _data:		Gender[]						= [];
	//#endregion
	//#region _get
	let _get:		StringDictionary<Gender>			= {};
	//#endregion
	//#region _select
	let _select:	StringDictionary<string>			= {};
	//#endregion
	//#region export class Gender
	export class Gender
	{
		//#region constructor
		constructor(object?: any)
		{
			this.$type							= Gender.$type;
			this.Name							= _.defaultTo(object && object.Name, String.empty);
		}
		//#endregion

		//#region properties
		public		$type:						string;
		public		Name:						string;
		//#endregion
		//#region static properties
		static		$type:						string	= 'Gender';
		//#endregion

		//#region static method deserialize
		static		deserialize(object: Gender): Gender
		{
			switch(object && object.$type)
			{
				case Gender.$type:	return new Gender(object);
				default:			throw new TypeError(`Gender $type "${object && object.$type}" unrecoginized.`);
			}
		}
		//#endregion
	}
	//#endregion
	//#region export get data
	export declare let data:	Gender[];
	Object.defineProperty(Genders, 'data',		{ get: function() { return _data; }			});
	//#endregion
	//#region export get select
	export declare let select:	StringDictionary<string>;
	Object.defineProperty(Genders, 'select',	{ get: function() { return _select; }		});
	//#endregion
	//#region export get length
	export declare let length:	number;
	Object.defineProperty(Genders, 'length',	{ get: function() { return _data.length; }	});
	//#endregion
	//#region export function initialize
	export function	initialize(callback?: () => void): void
	{
		Service.get()
		.done
		(	function(genders)
			{
				_data	= _.sortBy(genders,	(gender) => gender.Name.toLowerCase() );
				_get	= _.keyBy(_data,	'Name');
				_select	= _.mapValues(_get,	(gender) => gender.Name);
				if(callback) callback();
			}
		);
	}
	//#endregion
	//#region export function get
	export function get(name):	Gender
	{
		return _get[name] || new Gender();
	}
	//#endregion
	//#region export function has
	export function has(code):	boolean
	{
		return (code in _get);
	}
	//#endregion
	//#region export namespace Service
	export namespace Service
	{
		//#region export function get
		export function get(): JQueryPromise<Gender[]>
		{
			return $.Deferred<Gender[]>(function(defer)
			{
				Ajax<Gender[]>('Genders', 'Get')
				.done
				(	function(genders)
					{
						defer.resolve(_.map(genders, (gender) => Gender.deserialize(gender)));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region export function saveAs
		export function save(genders: Gender[]): JQueryPromise<void>
		{
			return $.Deferred<void>(function(defer)
			{
				Ajax<void>('Genders', 'Save', { Genders: genders })
				.done
				(	function()
					{
						Genders.initialize();
						defer.resolve();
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
