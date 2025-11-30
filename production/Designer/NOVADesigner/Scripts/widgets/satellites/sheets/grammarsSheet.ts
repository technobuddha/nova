namespace Widget.GrammarsSheet
{
	export interface Options	extends Widget.Sheet.Options
	{
	}

	export interface Widget		extends Widget.Sheet.Widget
	{
		options:								Options;

		refresh(grammars: Array<string>):		void;
	}

	$.widget
	(	'eliza.grammarsSheet',
		$.eliza.sheet,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:	'Grammars',
				icon:	'eliza-icon-grammars'
			},
			//#endregion
			//#region _create
			_create:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('grammarsSheet')
				.append
				(	$('<div class="grammar-list ui-widget-content">')
					.append( $('<table class="stripe">') )
				);
			},
			//#endregion
			//#region refresh
			refresh:							function(grammars)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let table	= element.find('.grammar-list table');

				table.empty();
				_.each
				(	grammars,
					function(name)
					{
						table.append
						(	$('<tr>')
							.append
							(	$('<td>')
								.append( $('<span class="ui-icon ui-icon-document">') )
							)
							.append( $('<td class="name">').text(name) )
							.on
							(	'click',
								function()
								{
									$('.grammarsPage').grammarsPage('open', name);
								}
							)
							.on
							(	'contextmenu',
								function(event)
								{
									event.preventDefault();
									$('<ul>').popupMenu( { anchor: $(this) } )
									.popupMenu
									(	'addMenu',
										{	icon:		'ui-icon-pencil',
											text:		'Edit',
											separator:	false,
											enabled:	true,
											onClick:	function(cevent)				// eslint-disable-line no-unused-vars
											{
												$('.grammarsPage').grammarsPage('open', name);
											}
										}
									)
									.popupMenu
									(	'addMenu',
										{	icon:		'ui-icon-trash',
											text:		'Delete',
											separator:	false,
											enabled:	true,
											onClick:	function(cevent)				// eslint-disable-line no-unused-vars
											{
												$('.grammarsPage').grammarsPage('remove', name);
											}
										}
									)
									.focus();
								}
							)
						);
					}
				);
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	grammarsSheet: JQueryUI.Widget;
}

interface JQuery
{
	grammarsSheet(...args: any[]):		any;
}
