interface JQueryElizaNamespace
{
	pageManager: JQueryUI.Widget;
}

interface JQuery
{
	pageManager(...args: any[]):		any;
}

namespace Widgets
{
	const _arrangeDelayTime	= 100;

	$.widget
	(	'eliza.pageManager',
		$.eliza.manager,
		{
			//#region options
			options:
			{
				split:		'vertical'
			},
			_setOption:		function(key, value)
			{
				let widget	= this;

				widget._super(key, value);
				if(key === 'split')
					widget.arrange();
			},
			//#endregion Options
			//#region _create
			_create:		function()
			{
				let widget		= this;
				let element		= widget.element;

				widget.timer	= null;
				widget._super();
				element
				.addClass('pageManager')
				//#region taskBar
				.append
				(	$('<aside class="taskBar">')
					.append
					(	$('<div class="overflow ui-widget-header">')
						.append
						(	$('<span class="ui-icon eliza-icon-overflow">')
							.on
							(	'click',
								function(event)
								{
									event.stopPropagation();
									let menu = $('<ul>').popupMenu( { my: 'left bottom', at: 'left bottom', anchor: element.find('.overflow') } );

									element.find('.page.minimized:visible').each
									(	function()
										{
											let self = this;

											menu.popupMenu
											(	'addMenu',
												{	icon:		'eliza-icon-window',
													text:		$(this).page('option', 'title'),
													separator:	false,
													enabled:	true,
													onClick:	function()
													{
														$(self).page('restore');
													}
												}
											);
										}
									);
									menu.focus();
								}
							)
						)
					)
				)
				//#endregion
				//#region on sized
				.on
				(	'sized',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						event.stopPropagation();
						if(element.is(event.target))
						{
							widget.arrange();
						}
					}
				)
				//#endregion
				//#region on page:minimize page:restore
				.on
				(	'page:minimize page:restore',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						widget.arrange();
					}
				)
				//#endregion
				//#region on page:closed
				.on
				(	'page:closed',
					function()
					{
						widget.arrange();
						element.children('.page.normal:visible, .page.maximized:visible').first().page('activate');
					}
				);
				//#endregion
			},
			//#endregion _create
			arrange:		function()
			{
				let widget		= this;

				if(widget.timer)
					Delay.cancel(widget.timer);
				widget.timer = Delay( function() { widget._arrange(); }, _arrangeDelayTime);
			},
			_arrange:		function()
			{
				let widget		= this;
				let element		= widget.element;
				let options		= widget.options;
				let sizer		= new Sizer(element);
				let minimized	= element.children('.page.minimized:visible');
				let page		= element.children('.page.normal:visible, .page.maximized:visible');
				let	taskBar		= element.children('.taskBar');

				widget.timer	= null;
				//#region display minimized pages on the taskbar
				if(minimized.length)
				{
					let overflow	= taskBar.children('.overflow').removeClass('ui-state-error-text');

					taskBar.show();
					sizer.bottom(taskBar);
					let taskSizer	= new Sizer(taskBar);

					taskSizer.right(overflow);
					taskSizer.relativeTo(taskBar);
					$.each
					(	minimized,
						function()
						{
							if(taskSizer.canFit($(this)))
								taskSizer.left($(this));
							else
							{
								taskSizer.hide($(this));
								overflow.addClass('ui-state-error-text');
							}
						}
					);
				}
				else
					taskBar.hide();
				//#endregion

				let pages		= page.length;

				//#region Hide maximize buttons when there is only one page open
				if(pages <= 1)
					page.removeClass('normal').addClass('maximized');
				else
					page.removeClass('maximized').addClass('normal');
				//#endregion
				//#region tile pages
				if(pages)
				{
					let size	= Math.ceil(Math.sqrt(pages));
					let wins	= size * size;

					if(options.split === 'vertical')
					//#region vertical split
					{
						let rows	= [];

						for(let i = 0; i < size; ++i) rows.push(size);
						while(wins > pages)
						{
							--rows[0];
							if(rows[0] === 0)
								rows.shift();
							else
							{
								for(let i = 0; i < rows.length-1; ++i)
								{
									for(let j = i; j < rows.length; ++j)
									{
										if(rows[j] - rows[i] > 1)
										{
											++rows[i];
											--rows[j];
										}
									}
								}
							}
							--wins;
						}
						let top		= sizer.windowTop;
						let left	= sizer.windowLeft;
						let height	= sizer.windowHeight / rows.length;
						let row		= 0;
						let col		= 0;

						page.each
						(
							function()
							{
								let width	= sizer.windowWidth / rows[row];

								$(this).css( { top: top, left: left, width: width, height: height, 'max-width': width, 'max-height': height } ).trigger('sized');
								++col;
								left	+= width;
								if(col >= rows[row])
								{
									++row;
									col		 = 0;
									top		+= height;
									left	 = sizer.windowLeft;
								}
							}
						);
					}
					//#endregion
					else
					//#region horizontal split
					{
						let cols	= [];

						for(let i = 0; i < size; ++i) cols.push(size);
						while(wins > pages)
						{
							--cols[0];
							if(cols[0] === 0)
								cols.shift();
							else
							{
								for(let i = 0; i < cols.length-1; ++i)
								{
									for(let j = i; j < cols.length; ++j)
									{
										if(cols[j] - cols[i] > 1)
										{
											++cols[i];
											--cols[j];
										}
									}
								}
							}
							--wins;
						}
						let top		= sizer.windowTop;
						let left	= sizer.windowLeft;
						let width	= sizer.windowWidth / cols.length;
						let row		= 0;
						let col		= 0;

						page.each
						(
							function()
							{
								let height	= sizer.windowHeight / cols[col];

								$(this).css( { top: top, left: left, width: width, height: height, 'max-width': width, 'max-height': height } ).trigger('sized');
								++row;
								top		+= height;
								if(row >= cols[col])
								{
									++col;
									row		 = 0;
									left	+= width;
									top		 = sizer.windowTop;
								}
							}
						);
					}
					//#endregion
				}
				//#endregion
			},
			//#endregion _create
			//#region addPage
			addPage:		function(newPage)
			{
				let widget	= this;
				let element	= widget.element;

				element.prepend(newPage);
				widget.arrange();
			},
			//#endregion
			//#region activatePage
			activatePage:	function(page)
			{
				let widget	= this;
				let element	= widget.element;

				element.prepend( page.page('restore') );
			}
			//#endresion
		}
	);
}
