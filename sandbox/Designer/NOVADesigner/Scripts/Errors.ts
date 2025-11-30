namespace Errors
{
	let	_errorID	= 0;

	export type		Severity	=	'warning'
									|	'error'
									;

	export function set(control: JQuery, message: string, errorSeverity: Severity = 'warning'): JQuery
	{
		if(message)
		{
			let silent	= false;

			if(control.is('[errorID]') && control.attr('errorSeverity') === errorSeverity && control.attr('errorMessage') === message)
				silent = true;

			control
			.uniqueId()
			.attr('errorID',		control.attr('errorID') || ++_errorID)
			.attr('errorSeverity',	errorSeverity || control.attr('severity') || 'warning')
			.attr('errorMessage',	message);

			if(!silent)
				control.trigger('errorChange');

			if(control.is(':focus'))
				$('#status .errorMessage').text(message);					//TODO NOVA-1328 should call static bar function
		}
		else
			Errors.clear(control);

		return control;
	}

	export function clear(control: JQuery, includeChildren?: boolean): JQuery
	{
		let	silent	= !control.is('[errorID]');

		control.removeAttr('errorID').removeAttr('errorMessage').removeAttr('errorSeverity');
		if (includeChildren)
			control.find('[errorID]').removeAttr('errorID').removeAttr('errorMessage').removeAttr('errorSeverity');

		if(!silent)
			control.trigger('errorChange');

		if(control.is(':focus'))
			$('.statusBar').statusBar('errorMessage', String.empty);		//TODO NOVA-1328 should call static bar function

		return control;
	}

	/**
	 * Shows an animation that moves and transforms a box from the source element to the destination.
	 * @param source
	 * @param destination
	 * @param doFocus - When true, set focus to destination.
	 * @param callback - Function invoked once the animation is completed
	 */
	export function animateErrorSelection(source: JQuery, destination: JQuery, doFocus: boolean, callback: Function)
	{

		$(document.body).append
		(	$('<div class="errorCallout">')
			.css
			(
				{	top:	source.offset().top,
					left:	source.offset().left,
					width:	source.outerWidth(),
					height:	source.outerHeight()
				}
			)
			.animate
			(
				{
					top:	destination.offset().top,
					left:	destination.offset().left,
					width:	destination.outerWidth(),
					height:	destination.outerHeight()
				},
				{
					duration:	500,
					complete:	function()
					{
						$(this).animate
						(
							{
								opacity: 0
							},
							{
								duration:	400,
								complete:	function()
								{
									$(this).remove();

									if(doFocus)
										destination.focus();
									if (callback)
										callback();
								}
							}
						);
					}
				}
			)
		);

	}
}