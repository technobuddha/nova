namespace Stash
{
	interface WatcherEvent
	{
		key:					string;
		newValue:				string;
		oldValue:				string;
		storageArea:			Storage;
		url:					string;
	}


	let _prefix:				string													= 'NOVA:';
	let _watchers:				StringDictionary<Array<(event: WatcherEvent) => void>>	= {};
	let	_localStorageAvailable: boolean;

	try
	{
		let x		= '__storage_test__';

		localStorage.setItem(x, x);
		localStorage.removeItem(x);
		_localStorageAvailable	= true;
	}
	catch(e)
	{
		_localStorageAvailable	= false;
	}

	if(_localStorageAvailable)
	{
		window.addEventListener
		(	'storage',
			function(e: StorageEvent)
			{
				if(e.key.startsWith(_prefix))
				{
					let event:	WatcherEvent	= { key: e.key.substr(_prefix.length), newValue: e.newValue, oldValue: e.oldValue, storageArea: e.storageArea, url: e.url };

					if(event.key in _watchers)
						_.each(_watchers[event.key], function(v) { v(event); });
				}
			}
		);
	}

	export namespace local
	{
		export function setItem(key: string, value: string): void
		{
			if(_localStorageAvailable)
				localStorage.setItem(_prefix + key, value);
		}

		export function getItem(key: string): string
		{
			return _localStorageAvailable ? localStorage.getItem(_prefix + key) : null;
		}

		export function removeItem(key: string): void
		{
			if(_localStorageAvailable)	localStorage.removeItem(_prefix + key);
		}

		export function watchItem(key: string, callback: (event?: WatcherEvent) => void): void
		{
			if(key in _watchers)
				_watchers[key].push(callback);
			else
				_watchers[key] = [ callback ];
		}
	}
}
