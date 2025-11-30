interface JQueryElizaNamespace
{
	clickable: JQueryUI.Widget;
}

interface JQuery
{
	clickable(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.clickable',
		{
			_create:	function()
			{
				let widget	= this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('clickable')
				.attr('tabindex', '0')
				.on
				(	'keydown',
					function(event)
					{
						if(event.which === Keycode.space		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.stopPropagation();
							event.preventDefault();
							element.trigger('click');
						}
					}
				);
			}
		}
	);
}
