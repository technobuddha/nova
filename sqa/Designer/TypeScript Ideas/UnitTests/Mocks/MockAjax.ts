/// <reference path="C:\\Engineering\\CloudX\\NOVA\\trunk\\Designer\\NOVADesigner\\Types\\jquery\\jquery.d.ts" />
/*

API compatible with actual Ajax function in Ajax.ts. 
Use it instead of Ajax when real web service calls are not needed
because Ajax.ts brings in a slue of additional files (see below).

Attach a callback function to Ajax.Callback that returns a CallbackResult
with the actions to take after the callback.

Partial list of files to reference if you want to use Ajax.ts itself:
<reference path="../../NOVADesigner/Scripts/UI.ts" />
<reference path="../../NOVADesigner/Scripts/Dialogs.ts" />
<reference path="../../NOVADesigner/Scripts/Delay.ts" />
<reference path="../../NOVADesigner/Scripts/Bubble.ts" />
<reference path="../../NOVADesigner/Scripts/MasterLogin.ts" />
<reference path="../../NOVADesigner/Scripts/Ajax.ts" />

*/
namespace Mocks
{
	export namespace Ajax
	{
		export class CallbackResult
		{
			constructor()
			{
				this.Failed = false;
				this.Data = null;
				this.TextStatus = null;
				this.Status = 0;
				this.ErrorThrown = null;
				this.JqXHR = null;
			}
			/** Selects whether to call promise.done or promise.fail. */
			public Failed : boolean = false;

			/** When Failed=false, this is the first parameter sent into promise.done() */
			public Data : any;

			/** When Failed=false, this is the second parameter sent into promise.done() */
			public TextStatus: string;
			/** When Failed=true, this is the second parameter sent into promise.fail() */
			public Status: number;
			/** When Failed=true, this is the third parameter sent into promise.fail() */
			public ErrorThrown: string;

			public JqXHR : string;
		}

		type callbackHandler = ()=> Mocks.Ajax.CallbackResult;

		/**
		Set this property with a callback that will supply the results
		passed back through the $.Deferred object.
		*/
		let _callback: callbackHandler = null;

		export function getCallback() : callbackHandler
		{
			return _callback;
		}

		export function setCallback(cb: callbackHandler)
		{
			_callback = cb;
		}
	}
}

var Ajax =
(	function()
	{	'use strict';

		/** Mock: API compatible with Ajax.ts's function.
		*/
		return function Ajax<T>(service, operation, args?, options?:JQueryAjaxSettings)
		{
			return $.Deferred<T>(function(defer)
			{
				if (Mocks.Ajax.getCallback() == null)
				{
					defer.resolve(null, null, null);
				}
				else
				{
					let callback = Mocks.Ajax.getCallback();
					let callbackResult = callback();

					if (!callbackResult.Failed)
						defer.resolve(callbackResult.Data, callbackResult.TextStatus, callbackResult.JqXHR);
					else
						defer.reject(callbackResult.JqXHR, callbackResult.Status, callbackResult.ErrorThrown);
				}
			}).promise();
		}
	}

)();