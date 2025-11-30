interface JQueryElizaNamespace
{
	titleBar: JQueryUI.Widget;
}

interface JQuery
{
	titleBar(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.titleBar',
		{
			//#region options
			options:
			{
				title:			'NOVA Designer',
				buttons:		[],
				windows:		[],
				// fully defined jquery elements that appear to the right of the windows group
				// These can also be functions return a jquery object.
				rightElements:	[]
			},
			_setOption:					function(key, value)
			{
				let widget	= this;

				widget._super(key, value);

				if(key === 'buttons')
					widget._renderButtons();
				else
				if(key === 'windows')
					widget._renderWindows();
				else
				if(key === 'rightElements')
					widget._renderRightElements();
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('titleBar')
				.append( $('<div class="buttons">') )
				.append( $('<div class="title">').text(options.title) )
				.append( $('<div class="windows">') );

				widget._renderButtons();
				widget._renderWindows();
				widget._renderRightElements();
			},
			//#endregion
			//#region _renderButtons
			_renderButtons:				function()
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;
				let buttons	= element.children('.buttons').empty();

				$.each
				(	options.buttons,
					function(i, button)
					{
						buttons.append(widget._renderButton(button));
					}
				);
			},
			//#endregion
			//#region _renderButton
			// Button object must have these properties:
			// * icon		File name in Images/Icons/16/FFFFFF. If url parameter is used, this can be null.
			// * title		Tooltip text
			// * onClick	function that is called when click occurs
			_renderButton:				function(button, url)
			{
				if (!url)
					url = 'Images/Icons/16/FFFFFF/' + button.icon + '.png';

				return $('<span class="button">')
				.css('background-image', 'url(' + url + ')')
				.attr('title', button.title)
				.on
				(	'click',
					function(event)
					{
						event.stopPropagation();
						button.onClick.call(this);
						Access.keepAlive();	// because stopPropagation prevents window.click from doing this
					}
				);
			},
			//#endregion
			//#region _renderWindows
			_renderWindows:				function()
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;
				let windows	= element.children('.windows').empty();

				$.each
				(	options.windows,
					function(i, window)
					{
						windows.append
						(	window.button = $('<span class="button">')
							.css('background-image', 'url(' + (window.active ? 'Images/Icons/16/000000' : 'Images/Icons/16/FFFFFF') + '/' + window.icon + '.png)')
							.toggleClass('active', window.active)
							.toggleClass('inactive', !window.active)
							.attr('title', window.title)
							//#region on click
							.on
							(	'click',
								function(event)
								{
									event.stopPropagation();
									let target	= $('.' + window.target);

									window.active = !window.active;
									if(target.hasClass('sheet'))
										target.sheet	(window.active ? window.maximize ? 'maximize' : 'restore' : 'close');
									else
									if(target.hasClass('display'))
										target.display	(window.active ? window.maximize ? 'maximize' : 'restore' : 'close');
									Access.keepAlive();	// because stopPropagation prevents window.click from doing this
								}
							)
							//#endregion
						);
					}
				);
			},
			//#endregion
			//#region _renderRightElements
			_renderRightElements:			function()
			{
				let widget	= this;
				let options	= widget.options;
				let element = widget.element;

				element.children('.rightElements').remove();

				if(options.rightElements)
				{
					element.append
					(	$('<div class="rightElements">')
						.append
						(	_.map
							(	options.rightElements,
								function(re: any)
								{
									return _.isFunction(re) ? re() : re;
								}
							)
						)
					);
				}
			},
			//#endregion
			//#region _displayWindowButton
			_displayWindowButton:		function(window)
			{
				window.button.css('background-image', 'url(' + (window.active ? 'Images/Icons/16/000000' : 'Images/Icons/16/FFFFFF') + '/' + window.icon + '.png)')
				.toggleClass('active', window.active)
				.toggleClass('inactive', !window.active);
			},
			//#endregion
			//#endregion
			//#region refreshWindowButton
			refreshWindowButton:		function(target)
			{
				let widget	= this;
				let options	= widget.options;

				_.each
				(	options.windows,
					function(window)
					{
						if(target.hasClass(window.target))
						{
							window.active	= !target.hasClass('closed');
							widget._displayWindowButton(window);
						}
					}
				);
			},
			//#endregion
		}
	);
}
