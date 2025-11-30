interface JQuery
{
	tabs(method: 'addPane',	pane: JQuery):		JQuery;

	tabs(...args: any[]):						any;
}


namespace Widgets
{
	$.widget
	(	'ui.tabs',
		$.ui.tabs,
		{
			_create:			function()
			{
				let widget = this;
				widget._super();
			},

			addPane:			function(pane)
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;
				let active	= options.active;

				element.children('.ui-tabs-nav').append
				(	$('<li>')
					.append
					(	$('<a>')
						.attr('href', '#' + pane.prop('id'))
						.attr('title', pane.pane('option', 'title'))
						.toggleClass('dirty', pane.pane('option', 'dirty'))
						.text( pane.pane('option', 'title') )
					)
					.append
					(	$('<span class="ui-icon ui-icon-close" role="presentation" title="Close">')
						.on
						(	'click',
							function()
							{
								$(document.activeElement).blur();
								pane.pane('close')
							}
						)
					)
				);

				if(pane.css('display') === 'flex')
					pane.addClass('ui-tabs-flex-fix');

				if(!pane.parent().is(element))
					element.append( pane );
				widget.refresh();

				widget._setOption('active', active === false ? -1 : active);
			},
		}
	);
}
