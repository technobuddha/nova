namespace ReleaseStates
{
	//#region _data
	// An array of the names, sorted by name.
	let _data:		ReleaseState[]					= [];
	//#endregion
	//#region _get
	// An object that holds each releaseState object.
	// Property is the id; value is the release state object.
	let _get:		NumberDictionary<ReleaseState>		= {};
	//#endregion
	//#region _select
	// An object that holds name, value pairs that support our select widget.
	// Each property's name is the id ("value") and the property value is the text ("name").
	let _select:	NumberDictionary<string>			= {};
	//#endregion
	//#region export class ReleaseState
	export class ReleaseState
	{
		//#region constructor
		constructor(object?: any)
		{
			this.$type							= ReleaseState.$type;
			this.Id								= _.defaultTo(object && object.Id,			0);
			this.Name							= _.defaultTo(object && object.Name,		'[Unknown]');
			this.Deleted						= _.defaultTo(object && object.Deleted,		false);
		}
		//#endregion

		//#region properties
		public		$type:						string;
		public		Id:							number;
		public		Name:						string;
		public		Deleted:					boolean;
		//#endregion
		//#region static properties
		static		$type:						string		= 'ReleaseState';
		//#endregion

		//#region static method deserialize
		static		deserialize(object: any): ReleaseState
		{
			switch(object && object.$type)
			{
				case ReleaseState.$type:		return new ReleaseState(object);
				default:						throw new TypeError(`ReleaseState $type "${object && object.$type}" not recognized.`);
			}
		}
		//#endregion
	}
	//#endregion
	//#region export get data
	export declare const data:		ReleaseState[];
	Object.defineProperty(ReleaseStates, 'data',	{ get: function() { return _data; }			});
	//#endregion
	//#region export get select
	export declare const select:	NumberDictionary<string>;
	Object.defineProperty(ReleaseStates, 'select',	{ get: function() { return _select; }		});
	//#endregion
	//#region export get length
	export declare const length:	number;
	Object.defineProperty(ReleaseStates, 'length',	{ get: function() { return _data.length; }	});
	//#endregion
	//#region export function initialize
	export function initialize(callback?: () => void): void
	{
		Service.get()
		.done
		(	function(releaseStates)
			{
				_data	= _.sortBy(releaseStates, (releaseState) => releaseState.Name.toLowerCase());
				_get	= _.keyBy(_data,	'Id');
				_select	= _.mapValues(_get, (releaseState) => releaseState.Name);
				if(callback) callback();
			}
		);
	}
	//#endregion
	//#region export function get
	export function get(code: number): ReleaseState
	{
		return _get[code] || new ReleaseState();
	}
	//#endregion
	//#region export function has
	export function has(code: number): boolean
	{
		return (code in _get);
	}
	//#endregion
	//#region export namespace Service
	export namespace Service
	{
		//#region export function get
		export function get():	JQueryPromise<ReleaseState[]>
		{
			return $.Deferred<ReleaseState[]>(function(defer)
			{
				Ajax<ReleaseState[]>('ReleaseStates', 'Get')
				.done
				(	function(releaseStates)
					{
						defer.resolve( _.map(releaseStates, (releaseState) => ReleaseState.deserialize(releaseState)));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region export function saveAs
		export function save(releaseStates: ReleaseState[]): JQueryPromise<void>
		{
			return $.Deferred<void>(function(defer)
			{
				Ajax<void>('ReleaseStates', 'Save', { releaseStates: releaseStates })
				.done
				(	function()
					{
						ReleaseStates.initialize
						(	function()
							{
								defer.resolve();
							}
						)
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
