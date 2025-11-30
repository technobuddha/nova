interface Delay { (callback, time?): number, cancel: (handle) => void };

var Delay	= <Delay>function(callback: () => void, time?: number)
{
	return setTimeout(callback, time || 0);
}

Delay.cancel	= function(handle: number)
{
	clearTimeout(handle);
}



