namespace InternalClipboard
{
	//#region ClipType
	type	ClipType		=	'modules'
						|	'moduleComponents'
						|	'definitions'
						|	'applications'
						;
	//#endregion
	//#region interface ClipboardStash
	interface ClipboardStash
	{
		$type:					string;
		version:				string;
		type:					ClipType;
		contents:				string;
		hostname:				string;
	}
	//#endregion
	//#region interface ExportedClipboard
	interface ExportedClipboard
	{
		$type:					string;
		version:				string;
		clipboard:				ClipboardStash;
		crc:					number;
	}
	//#endregion
	const	$type		= 'NOVA.InternalClipboard';
	const	_version	= '1.1';
	let		_stash		= <ClipboardStash>{ $type: $type, version: _version, type: null, contents: null, hostname: location.hostname };
	let		_watchList	= new Array<(type: ClipType) => void>();

	//#region export interface Clipboard
	export class Clipboard
	{
		constructor()
		constructor(items: Array<any>, application?: Applications.Application, modules?: NumberDictionary<Modules.Module>)
		constructor(items?: Array<any>, application?: Applications.Application, modules?: NumberDictionary<Modules.Module>)
		{
			this.items			= _.defaultTo(items,		new Array<any>());
			this.application	= _.defaultTo(application,	null);
			this.modules		= _.defaultTo(modules,		null);
			this.voiceTalent	= null;
		}

		public		items:						Array<any>;
		public		application:				Applications.Application;
		public		modules:					NumberDictionary<Modules.Module>;
		public		voiceTalent:				string;
	}
	//#endregion
	//#region export initialize
	export function initialize(callback: () => void): void
	{
		try
		{
			let stashed	= <ClipboardStash>JSON.parse(Stash.local.getItem('clipboard'));
			if(stashed)
			{
				if(stashed.version === _version)
					_stash = stashed;
			}
		}
		catch(e)
		{
			//ignore the error and don't update the clipboard
		}


		$('.statusBar').statusBar('initializeClipboard', _stash.type);

		Stash.local.watchItem
		(	'clipboard',
			function(e)
			{
				try
				{
					let stashed = JSON.parse(e.newValue);
					if(stashed)
					{
						if(stashed.version === _version)
							_stash = stashed;
					}
				}
				catch(e)
				{
					//ignore the error and don't update the clipboard
				}

				let forSB = (typeof _stash.contents === 'string') ? JSON.parse(_stash.contents) : _stash.contents;
				$('.statusBar').statusBar('clipboard', _stash.type, forSB);
				_.each(_watchList, function(watcher) { watcher(_stash.type); });
			}
		);

		if(callback) callback();
	}
	//#endregion
	//#region export copy
	export function copy(type: ClipType, object: Clipboard, hostname?: string): void
	{
		Stash.local.setItem('clipboard', JSON.stringify(_stash = { $type: $type, version: _version, type: type,  contents: JSON.stringify(object), hostname: hostname || location.hostname }));

		$('.statusBar').statusBar('clipboard', type, object);

		_.each(_watchList, function(watcher) { watcher(type); });
	}
	//#endregion
	//#region export type
	export declare let type:		ClipType;
	Object.defineProperty(InternalClipboard, 'type',		{ get: function() { return _stash.type; }		});
	//#endregion
	//#region export hostname
	export declare let hostname:	string;
	Object.defineProperty(InternalClipboard, 'hostname',	{ get: function() { return _stash.hostname; }	});
	//#endregion
	//#region export exportClipboard
	export function exportClipboard():	string
	{
		let	clip	= <ClipboardStash>{ type: _stash.type, contents: JSON.parse(_stash.contents), hostname: _stash.hostname };

		return JSON.stringify( <ExportedClipboard>{ $type: $type, version: _version, clipboard: clip, crc: JSON.stringify(clip).crc32() } );
	}
	//#endregion
	//#region export validateExportedClipboard
	export function validateExportedClipboard(text: string): boolean
	{
		try
		{
			let object	= JSON.parse(text);

			return object.$type === $type && object.version === _version && JSON.stringify(object.clipboard).crc32() === object.crc;
		}
		catch(e)
		{
			return false;
		}
	}
	//#endregion
	//#region export copyExportedClipboard
	export function copyExportedClipboard(text: string): void
	{
		let object	= <ExportedClipboard>JSON.parse(text);

		if(object.$type === $type && JSON.stringify(object.clipboard).crc32() === object.crc)
		{
			this.copy(object.clipboard.type, object.clipboard.contents, object.clipboard.hostname);
		}
		else
			throw new Error('Clipboard not in correct format');
	}
	//#endregion
	//#region export paste
	export function paste() : Clipboard
	{
		return JSON.parse(_stash.contents);
	}
	//#endregion
	//#region export clear
	export function clear(): void
	{
		this.copy(null, null);
	}
	//#endregion
	//#region export watch
	export function watch(callback:	(type: ClipType) => void): void
	{
		_watchList.push(callback);
	}
	//#endregion
}
