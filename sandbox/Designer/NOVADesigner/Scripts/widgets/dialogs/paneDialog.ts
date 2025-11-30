namespace Dialogs
{
	interface Options		extends Widget.PaneDialog.Options
	{
		pane:			JQuery;
		value?:			any;
	};

	export function pane<T>(options: Options): JQueryPromise<T>
	{
		return $.Deferred<T>(function(defer)
		{
			options.pane.pane
			(	'option',
				{
					saved:	(event, ui)	=> defer.resolve(ui.value),
					cancel: () => defer.reject()
				}
			);

			$('<div>').attr('title', options.title)
			.append( options.pane )
			.paneDialog($.extend({}, options, { cancel: () => defer.reject() }));
			;

			options.pane.val(options.value);
		}).promise();
	}
}

namespace Widget.PaneDialog
{
	//#region Options
	export interface Options		extends JQueryUI.DialogOptions
	{
		save?:									() => void;
		cancel?:								() => void;
	}
	//#endregion
	//#region Widget
	export interface Widget			extends JQueryUI.WidgetInstance
	{
		options:								Options;

		close():								void;
	}
	//#endregion

	$.widget
	(	'eliza.paneDialog',
		$.ui.dialog,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				width:			660,
				modal:			true,
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let toolbar;

				//Since dialog defines _init, we don't get the automatic polymorphism so we do it manually
				element.data(Object.getPrototypeOf(Object.getPrototypeOf(widget)).widgetFullName, element.data(widget.widgetFullName));

				element
				.addClass('paneDialog')
				.prepend( $('<div class="ui-widget-header">') )
				.prepend( toolbar = $('<section>').toolbar() )
				//#region on dialog:open
				.on
				(	'dialog:open',
					function()
					{
						element.find('.pane').addClass('active').pane('activate');
					}
				)
				//#endregion
				//#region on dialog:beforeclose
				.on
				(	'dialog:beforeclose ',
					function(event)
					{
						let pane	= element.children('.pane');
						if(pane.length)
						{
							event.preventDefault();
							pane.pane('close');
						}
					}
				)
				//#endregion
				//#region on dialog:close
				.on
				(	'dialog:close',
					function()
					{
						element.remove();
					}
				)
				//#endregion
				//#region on pane:title
				.on
				(	'pane:title',
					function(event, ui)
					{
						element.closest('.ui-dialog').find('.ui-dialog-title').toggleClass('dirty', ui.dirty).text(ui.title);
					}
				)
				//#endregion
				//#region on pane:toolbar.render
				.on
				(	'pane:toolbar.render',
					function(event, ui)
					{
						toolbar.toolbar('render', ui.widget, ui.tools);
					}
				)
				//#endregion
				//#region on pane:toolbar.update
				.on
				(	'pane:toolbar.update',
					function(event, ui)
					{
						toolbar.toolbar('update', ui.widget, ui.tools);
					}
				)
				//#endregion
				//#region on pane:saved
				.on
				(	'pane:saved',
					function()
					{
						options.cancel	= null;
						if(options.save)
							options.save();

						widget.close();
					}
				)
				//#endregion
				//#region on pane:closed
				.on
				(	'pane:closed',
					function()
					{
						let pane	= element.children('.pane');
						if(pane.length)
							pane.remove();

						if(options.cancel)
							options.cancel();
						widget.close();
					}
				)
				//#endregion
				;

				element.find('.pane').addClass('open active');

				widget._super();
			},
			//#endregion
			//#region override(dialog) close
			close:					function()
			{
				let	widget	= <Widget>this;

				widget._super();
			},
			//#endregion
		}
	);
}

interface JQuery
{
	paneDialog(...args: any[]):	JQuery;
}
