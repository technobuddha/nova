namespace SystemClipboard
{
	//#region copy
	/**
	 * This code is tricky to follow. So here's what is happening.
	 * The caller must be a keydown event related to CTRL+X or CTRL+C
	 * or the system's cut or copy event.
	 * This function depends on the browser handling those events normally.
	 * This function is called prior to the browser handling them
	 * and it establishes a selection from which the browser will retrieve the text.
	 * It has a timer that should execute cleanup code after the browser finishes its event.
	 * @param event
	 * @param text
	 */
	export function copy(event: JQueryEventObject, text:string): JQueryPromise<void>
	{
		return $.Deferred<void>(function(defer)
		{
		// Create a new selection that hosts the text.
		// The browser's event handling will access the text in this new selection.
			let selection	= document.getSelection();
			let orange		= selection.getRangeAt(0);
			let range		= document.createRange();
			let dummy		= $('<p contenteditable="true">').css({ 'position': 'absolute', 'left': '0px', 'top': '-100px' }).text(text);

			if($('.ui-dialog').length)
				$('.ui-dialog').last().append(dummy);
			else
				$(document.body).append(dummy);

			range.selectNode($(dummy)[0].firstChild);
			selection.removeAllRanges();
			selection.addRange(range);

			_.defer	// timer allows the browser to do its work
			(	function()
				{	// when the timer is done, clean up the selection holder
					$(dummy).remove();
					selection.removeAllRanges();
					selection.addRange(orange);
					defer.resolve();
				}
			);
		}).promise();
	}
	//#endregion
	//#region paste
	export function paste(event: JQueryEventObject): JQueryPromise<string>
	{
		return $.Deferred<string>(function(defer)
		{
			event.preventDefault();
			defer.resolve((event.originalEvent as ClipboardEvent).clipboardData.getData('text/plain'));
		}).promise();
	}
	//#endregion
}
