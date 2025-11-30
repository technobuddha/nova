namespace Widgets
{
	$.widget
	(	'ui.dialog',
		$.ui.dialog,
		{
			_create:			function()
			{
				let widget = this;

				widget.widgetEventPrefix	= 'dialog:';
				widget._super();
			},

			_allowInteraction: function( event )
			{
				return $(event.target).hasClass('ui-dialog-allowInteraction') || this._super(event);
			}
		}
	);
}

