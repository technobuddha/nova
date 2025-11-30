
namespace Widget.Pager
{
/**
	Pager widget with buttons for First, Previous, Next, and Last.
	* Use the 'pagechanged' event to receive a notification of the page change.
	  It is passed two parameters:
	  * Action string: 'first', 'prev', 'next', 'last'
	  * Page number integer, where 0 is the first page.
	* Always set the option totalPages. If 0, paging is disabled.
*/
	export interface Options
	{
		totalPages: number;
		pageSize: number;
		noPageMsg?: string;
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		options:							Options;

		_currentPage:						number;	// starting at 0

		setValue:							(value: number) => void;
		getValue:							() => number;
		val:								() => any;
		_onPageChange:						(action: string) => void;
		_refresh:							()=> void;
	}

	export const firstPage = 'first';
	export const lastPage = 'last';
	export const previousPage = 'prev';
	export const nextPage = 'next';

	$.widget
	(	'eliza.pager',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				totalPages:	 0,
				pageSize: 50,
				noPageMsg: 'No items to show'
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;

				widget._super(key, value);
				if (key === 'totalPages')
				{
					widget._refresh();
				}
			},
			//#endregion

			//#region _create
			_create:		function()
			{
				let widget	= this;
				let element	= widget.element;
				let options = widget.options;

				widget._super();
				widget._currentPage = 0;

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('pager')
				.append
				(	$('<button>').addClass('first').text('first')
					.button( { text: false, icons: { primary: 'ui-icon-seek-first' } } )
					.on
					(	'click',
						function()
						{
							widget._onPageChange(firstPage);
						}
					)
				)
				.append
				(
					$('<button>').addClass('prev').text('prev')
					.button( { text: false, icons: { primary: 'ui-icon-seek-prev'  } } )
					.on
					(	'click',
						function()
						{
							widget._onPageChange(previousPage);
						}
					)
				)
				.append($('<span>').addClass('pageInfo')
					.append($('<span>').html('Page&nbsp;'))
					.append($('<span class="currentPage">').text('?'))
					.append($('<span>').html('&nbsp;of&nbsp;'))
					.append($('<span class="totalPages">').text('?'))
				)
				.append($('<span>').addClass('noPages').text(options.noPageMsg))
				.append
				(	$('<button>').addClass('next').text('next')
					.button( { text: false, icons: { primary: 'ui-icon-seek-next'  } } )
					.on
					(	'click',
						function()
						{
							widget._onPageChange(nextPage);
						}
					)
				)
				.append
				(
					$('<button>').addClass('last').text('last')
					.button( { text: false, icons: { primary: 'ui-icon-seek-end'   } } )
					.on
					(	'click',
						function()
						{
							widget._onPageChange(lastPage);
						}
					)
				);

				widget._refresh();
			},
			//#endregion
			//#region onPageChange
			_onPageChange:				function(action)
			{
				let widget	= <Widget>this;
				let page	= 0;
				let cur = widget._currentPage;

				switch(action)
				{
					case firstPage:		
						page = 0;						
						break;
					case previousPage:	
						if (cur > 0)
							page = cur - 1;	
						break;
					case nextPage:	
						if (cur < widget.options.totalPages - 1)
							page = cur + 1;
						break;
					case lastPage:
						if (widget.options.totalPages > 0)
							page = widget.options.totalPages - 1;
						break;
				}
				if (page !== cur)
				{
					widget.setValue(page);
					widget.element.trigger('pagechanged', [action, page]);
				}
			},
			//#endregion

			//#region _refresh
			_refresh:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				let active = options.totalPages > 0;
				let firstActive = active && widget._currentPage > 0;
				let lastActive = active && widget._currentPage < options.totalPages - 1;
				element.find('button.first').button(firstActive ? 'enable' : 'disable');
				element.find('button.prev').button(firstActive ? 'enable' : 'disable');
				element.find('button.next').button(lastActive ? 'enable' : 'disable');
				element.find('button.last').button(lastActive ? 'enable' : 'disable');

				element.find('.totalPages').text(options.totalPages.toString());
				element.find('.currentPage').text((widget._currentPage + 1).toString());
				element.find('.pageInfo').toggle(active);
				element.find('.noPages').toggle(!active);
			},
			//#endregion

			//#region setValue
			setValue:					function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				widget._currentPage = value;
				widget._refresh();
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget	= <Widget>this;
				return widget._currentPage;
			},
			//#endregion
			//#region val
			val:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(arguments.length > 0)
				{
					widget.setValue(arguments[0]);
					return element;
				}
				else
				{
					return widget.getValue();
				}
			},
			//#endregion
		}
	);
}
interface JQueryElizaNamespace
{
	pager: JQueryUI.Widget;
}

interface JQuery
{
	pager(...args: any[]):		any;
}
