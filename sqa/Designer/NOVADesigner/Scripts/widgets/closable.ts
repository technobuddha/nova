interface JQueryElizaNamespace
{
	closable: JQueryUI.Widget;
}

interface JQuery
{
	closable(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.closable',
		{
			_create:		function()
			{
				let widget		= this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('closable')
				.on
				(	'close',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						widget._onBeforeClose
						(	function()
							{
								widget._onClose();
							}
						);
					}
				);
			},
			_onBeforeClose:	function(callback)
			{
				callback();
			},
			_onClose:		function()
			{
			}
		}
	);
}
