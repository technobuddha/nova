interface JQueryElizaNamespace
{
	emptyPage: JQueryUI.Widget;
}

interface JQuery
{
	emptyPage(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.emptyPage',
		$.eliza.page,
		{
			options:
			{
				title:			'Window',
				icon:			'empty'
			},
			_create:		function()
			{
				let widget			= this;
				let element			= widget.element;

				widget._super();
				element
				.addClass('emptyPage');

				//#region Menu
				element.children('.menu').append
				//#region Return Home
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-return-home' }, label: 'Return Home' } )
					.on
					(	'click',
						function()
						{
							element.find('.ui-tabs-nav li').each
							(	function()
								{
									let pane	= $('#' + $(this).attr('aria-controls'));
									let target	= pane.pane('origin');

									$(this).removeClass('ui-state-active ui-tabs-active');
									if(pane.hasClass('active'))
										pane.removeClass('active').addClass('inactive').pane('deactivate');
									if(target)
									{
										target.element.find('.ui-tabs-nav').append($(this));
										target.element.find('.tabs').append(pane).tabs('refresh');
										if(target.element.find('.ui-tabs-nav li').length === 1) pane.pane('activate');
									}
									else
										element.find('.tabs').tabs('refresh');
								}
							);
							element.find('.toolbar').empty();
							widget.activate();
						}
					)
				);
				//#endregion
			},
			//#endregion
			//#region override activate
			activate:			function()
			{
				let widget		= this;
				let element		= widget.element;

				widget._super();

				if(element.find('.pane.active').length === 0)
				{
					SheetManager.execute
					(
						{
							restore:	[ '.explorerSheet' ],
							invisible:	[ '.modulesSheet',  '.definitionsSheet', '.profileSheet', '.previewSheet' ]
						}
					);
				}
			},
			//#endregion
		}
	);
}
