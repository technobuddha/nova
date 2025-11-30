namespace Widget.Assembly
{
	export interface Options extends Widget.Undoable.Options
	{
		priority?:					number;
		module:						() => Modules.Module;
	}

	export interface Widget extends Widget.Undoable.Widget
	{
		options:					Options;

		notify:						JQuery[];
		dispatch:					Dispatcher.Dispatch;

		_passthroughOptions:		(...extend: any[])		=> any;
		_notify:
		{
			(text:		string):							void;
			(message:	JQuery):							void;
		}

		cut():												void;
		copy():												void;
		selectAll():										void;
		clearSelection():									void;
		move():												void;
		remove():											void;
		mark():												void;
		unmark():											void;
		autoBind():											void;
		manualBind():										void;
		unbind():											void;
		test(profile: Widget.ProfileSheet.Profile):			void;

		activate():											void;
		deactivate():										void;
		close():											void;
		abort():											void;
		notifications():									JQuery[];
		renameDefinition(originalName: string, newName: string):	void;
	}


	$.widget
	(	'eliza.assembly',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				priority:			1,
				module:				null,
			},
			_setOption:							function(key, value)
			{
				let widget	= <Widget>this;

				if(key === 'priority')
				{
					if(widget.dispatch)
						widget.dispatch.setPriority(value);
				}

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.notify				= [];
				widget.dispatch				= null;
				widget.widgetEventPrefix	= 'assembly:';

				element
				.addClass('assembly')
				.addClass('inactive')
				.uniqueId()
				.hide();
			},
			//#endregion
			//#region _passthroughOptions
			_passthroughOptions:			function(...extend: any[])
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return $.extend({ pageState: widget.pageState.proxy, module: options.module, language: element.attr('lang') }, extend);
			},
			//#endregion
			//#region _notify
			_notify:						function(message)
			{
				let widget	= <Widget>this;

				if(message instanceof jQuery)
					widget.notify.push(message);
				else
					widget.notify.push( $('<div>').text(message) );
			},
			//#endregion
			cut:							$.noop,
			copy:							$.noop,
			selectAll:						$.noop,
			clearSelection:					$.noop,
			move:							$.noop,
			remove:							$.noop,
			mark:							$.noop,
			unmark:							$.noop,
			autoBind:						$.noop,
			manualBind:						$.noop,
			unbind:							$.noop,
			test:							$.noop,
			//#region activate
			activate:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('inactive').addClass('active');
				widget.pageState.fire('ASSEMBLY:activated', element, element.closest('.modulePane'));
				widget._trigger('activate');
			},
			//#endregion
			//#region deactivate
			deactivate:						function()
			{
				let	widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('active').addClass('inactive');
				widget.pageState.fire('ASSEMBLY:deactivated', element, element.closest('.modulePane'));
				widget._trigger('deactivate');
			},
			//#endregion
			//#region close
			close:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.dispatch)
					widget.dispatch.stop();

				widget.pageState.fire('ASSEMBLY:closed', element, element.closest('.modulePane'));
				widget._trigger('closed');
			},
			//#endregion
			//#region abort
			abort:							function()
			{
				let widget	= <Widget>this;

				if(widget.dispatch)
					widget.dispatch.stop();
			},
			//#endregion
			//#region notifications
			notifications:					function()
			{
				let widget	= <Widget>this;
				let notify	= widget.notify;

				widget.notify	= [];
				return notify;
			},
			//#endregion

			//#region renameDefinition
			/**
			Definitions editors that rename a definition can have the assembly also rename that definition.
			*/
			renameDefinition: function(originalName: string, newName: string)
			{
				// implemented by subclasses
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	assembly(options?: Widget.Assembly.Options, element?: JQuery): Widget.Assembly.Widget;
}

interface JQuery
{
	assembly:
	{
		():													JQuery;
		(options: Widget.Assembly.Options):					JQuery;

		(method: 'notifications'):							JQuery[];
		(...args: any[]):									any;
	}
}

