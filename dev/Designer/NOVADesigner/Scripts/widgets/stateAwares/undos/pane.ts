namespace Widget.Pane
{
	export interface Options	extends Widget.Undo.Options
	{
		dirty?:								boolean;
		title?:								string;
		transient?:							boolean;
		unresolvedWarnings?:				boolean;
	}

	export interface Widget		extends Widget.Undo.Widget
	{
		options:												Options;
		defaultElement:											string;

		originalPage?:											any;

		_beforeCloseOptions:									() => any;
		_beforeClose():											JQueryPromise<void>;
		_close():												JQueryPromise<any>;
		_discardChanges():										JQueryPromise<void>;
		_beforeSaveOptions:										{};
		_beforeSave():											JQueryPromise<any>;
		_save():												JQueryPromise<any>;
		_renderToolbar():										void;
		_updateToolbar():										void;
		_createToolbar():										Array<Tools.Item>;

		close():												JQueryPromise<void>;
		canSave():												boolean;
		save():													JQueryPromise<any>;
		open():													void;
		activate():												void;
		deactivate():											void;
		refresh():												void;
		showElement():											void;
		friendlyName(format?: string):							string;
		title():												void;
		toolbar():												void;
		origin(page?: JQuery):									JQuery;
		setValue(value: any):									JQueryPromise<void>;
		getValue():												any;
		val():													any;
	}


	$.widget
	(	'eliza.pane',
		$.eliza.undo,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				dirty:				false,
				title:				'New Tab',
				transient:			false,
				unresolvedWarnings:	false,
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;

				widget._super(key, value);

				if(key === 'dirty' || key === 'title')
				{
					widget.title();
					widget.toolbar();

					if (key === 'dirty')
					{
						if (widget.pageState && (value === true))
							widget.pageState.changed();

						Access.keepAlive();
					}
				}
			},
			//#endregion
			//#region _create
			defaultElement:				'<article>',
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.widgetEventPrefix	= 'pane:';
				widget.originalPage				= null;

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				//#region on do

				.uniqueId()
				.addClass('pane')
				.addClass('ui-widget-content')
				//#region on update
				.on
				(	'update',
					function()
					{
						widget._setOption('dirty', true);
					}
				)
				//#endregion
				//#region on errorChange
				.on
				(	'errorChange',
					function()
					{
						widget.toolbar();
					}
				)
				//#endregion
				//#region on sized
				.on
				(	'sized',
					function()
					{
						if(element.hasClass('active'))
							widget.title();
					}
				)
				//#endregion
				//#region on pane:activate
				.on
				(	'pane:activate',
					function()
					{
						widget.toolbar();
						widget.title();

						let notifications	= [] as JQuery[];

						element.find('.assembly').each
						(
							function()
							{
								_.each(($(this).assembly('notifications') as JQuery[]), function(v) { notifications.push(v); });
							}
						);

						if(notifications.length)
						{
							Bubble.show
							(
								{
									my:			'left bottom',
									at:			'left top',
									of:			element,
									contents:	notifications,
									delay:		2000,
								}
							);
						}
					}
				)
				//#endregion
				//#region on nodeInserted
				.on
				(	'nodeInserted',
					function()
					{
						if(element.hasClass('active'))
						{
							widget.title();
							widget._renderToolbar();
						}
					}
				);
				//#endregion
			},
			//#endregion
			//#region _beforeCloseOptions
			/*
				*	@description			override optoins for the saveOrDiscardChanges dialog used by the _beforeClose method
				*/
			_beforeCloseOptions:	function() { return {} },
			//#endregion
			//#region _beforeClose
			/*	@description			Checks if there are conditions preventing the user from closing the pane, including changes and errors.
			 *	@returns {promise}		done: no issues or the user accepts saving
			 *							fail: user cancels, there is a validation error.
			 */
			_beforeClose:			function()
			{
				let widget = <Widget>this;
				let options = widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(options.dirty)
					{
						Dialogs.saveOrDiscardChanges( $.extend({ name: options.title, unresolvedErrors: !widget.canSave() }, widget._beforeCloseOptions()) )
						.done
						(	function(action)
							{
								if(action === 'save')
								{
									widget._save()
									.done(function()
										{
											widget._trigger('saved', null, { widget: widget, value: widget.getValue() });
											defer.resolve();
										})
									.fail(defer.reject);
								}
								else
								if(action === 'discard')
								{
									widget._discardChanges()
									.done(defer.resolve)
									.fail(defer.reject);
								}
								else
									defer.resolve();
							}
						)
						.fail(defer.reject);
					}
					else
						defer.resolve();
				}).promise();
			},
			//#endregion
			//#region _close
			/*
			 *	@description			low level close that handles the actual removal of this pane.
			 *							Subclasses do not use this for UI prompts or anything that can stop
			 *							the closure process. Those should be in _beforeClose.
			 *	@returns {promise}		done: the pane has closed
			 *							fail: an error has occured
			 */
			_close:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					element.removeClass('active').removeClass('open').hide();

					widget._trigger('closed', null, { widget: widget } );

					if(widget.originalPage)
						widget.originalPage.closePane(element);
					else
						element.remove();

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region _discardChanges
			_discardChanges:			function()
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					widget._setOption('dirty', false);

					widget._trigger('changesDiscarded', null, { widget: widget } );
					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region _beforeSaveOptions
			/*
			 *	@description			allows modifications to the options used by _beforeClose to handle the saveAs or discard dialog
			 */
			_beforeSaveOptions:			{},
			//#endregion
			//#region _beforeSave
			/*
			 *	@description			Prompts with unresolved errors dialog if needed, with only Cancel (no discard).
			 *	@returns {promise}		done: no validation errors
			 *							fail: user click cancel
			 */
			_beforeSave:				function()
			{
				let widget = <Widget>this;
				let options = widget.options;

				return $.Deferred<string>(function(defer)
				{
					if(options.dirty && !widget.canSave())
					{
						Dialogs.saveOrDiscardChanges( $.extend({ canDiscard: false, name: widget.friendlyName(), unresolvedErrors: true }, widget._beforeSaveOptions) )
						.done((action) => defer.resolve(action))
						.fail((action) => defer.reject(action));
					}
					else
						defer.resolve();
				}).promise();
			},
			//#endregion
			//#region _save
			/*
			 *	@description			low level close that handles the actual saving of the pane
			 *							this is a virtual method, and should be overridden in child widgets
			 *	@returns {promise}		done: the pane has been saved
			 *							fail: an error has occured
			 */
			_save:						function()
			{
				let widget	= <Widget>this;

				widget._setOption('dirty', false);
				widget._setOption('transient', false);
				return $.when<void>();
			},
			//#endregion
			//#region _renderToolbar
			_renderToolbar:				function()
			{
				let widget		= <Widget>this;
				let element	= widget.element;

				if(element.hasClass('active'))
					widget._trigger('toolbar.render', null, { widget: widget, tools: widget._createToolbar() } );
			},
			//#endregion
			//#region _updateToolbar
			_updateToolbar:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(element.hasClass('active'))
					widget._trigger('toolbar.update', null, { widget: widget } );
			},
			//#endregion
			//#region _createToolbar
			// Allows subclasses to create the toolbar on the fly
			_createToolbar:		function()
			{
				let widget		= <Widget>this;

				return new Array<Tools.Item>();
			},
			//#endregion
			//#region close
			/*
			 *	@description			Close the pane
			 *	@returns				promise
			 *							done: close is sucessful
			 *							fail: user canceled, or failure
			 */
			close:						function()
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					widget._beforeClose()
					.done
					(	function()
						{
							widget._close()
							.done(defer.resolve)
							.fail(defer.reject);
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region canSave
			/*
			 *	@description			Checks to see if the pane is in a savable condition
			 *	@returns {boolean}		true if the pane is savable
			 */
			canSave:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let errorMatch	= options.unresolvedWarnings === true ? '[errorID]' : '[errorID][errorSeverity=error]';

				return element.find(errorMatch).length === 0;
			},
			//#endregion
			//#region saveAs
			/*	@description			Provides a full process for saving, including user prompts and actual saving.
			 *							Use _save for the function that does the actual saving.
			 *	@returns				promise
			 *							done: beforesave and actual data saveAs are successful
			 *							fail: user cancels or there is an error
			 */
			save:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<any>(function(defer)
				{
					widget._beforeSave()
					.done
					(	function(action: string)
						{
							if (action === 'discard')
							{
								widget._discardChanges()
								.always(defer.reject);
								return;
							}
							let protection = null;

							if (widget.originalPage)
								widget.originalPage.element.append
								(	protection = $('<div class="protection">')
									.on('mousedown mouseup mouseover mousemove keydown keyup', function(event) { event.preventDefault(); event.stopPropagation(); })
								);

							widget._save()
							.done
							(	function(data)
								{
									widget._trigger('saved', null, { widget: widget, value: widget.getValue() });
									defer.resolve(data);
								}
							)
							.fail(defer.reject)
							.always
							(	function()
								{
									if (protection)
										protection.remove();
								}
							);
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region open
			open:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.addClass('open');
				widget._trigger('opened', null, { widget: widget } );
			},
			//#endregion
			//#region activate
			activate:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.closest('.page').find('.pane.active:not(#' + element.prop('id') + ')').pane('deactivate');
				element.addClass('active').removeClass('inactive');

				widget.title();
				widget._renderToolbar();
				widget._trigger('activate', null, { widget: widget } );
			},
			//#endregion
			//#region deactivate
			deactivate:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.addClass('inactive').removeClass('active');
				widget.title();
				widget._trigger('deactivate', null, { widget: widget } );
			},
			//#endregion
			//#region refresh
			/*
			 *	@description		Virtual method to reload the pane's contents
			 */
			refresh:					$.noop,
			//#endregion
			//#region showElement
			/*
			 *	@description			Virtual method to show a particular element within the pane
			 *							Used when panes hide element that can cause errors to be displayed
			 *	@param {jQuery}			target: the element that should be displayed
			 */
			showElement:				$.noop,
			//#endregion
			//#region friendlyName
			/*
				*	@description			Gets a user friendly name for this pane.
				*							Used by functions that are creating a list of pages and panes to close.
				*							This class's implementation is effectively an abstract definition. It returns a placeholder.
				*	@param {string}	format	There are three possible forms as determined by the format parameter:
				*							'short' (or null)	Just the name of the element, like a module or app name.
				*							'middle' 			The type and name of the element in the format Type "name".
				*							'full'				The container name, such as an application name associated with the module
				*												is added to the Middle format, if available. For example: Type "name" of Container.
				*												If a format cannot be represented, use one of the other lesser formats.
				*/
			friendlyName:				function(format?)
			{
				return 'Unknown';
			},
			//#endregion
			//#region title
			title:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(element.hasClass('open'))
					widget._trigger('title', null, { widget: widget, title: options.title, dirty: options.dirty });
			},
			//#endregion
			//#region toolbar
			toolbar:					function()
			{
				let widget	= <Widget>this;

				widget._updateToolbar();
			},
			//#endregion
			//#region origin
			origin:						function(page?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(page)
				{
					widget.originalPage	= arguments[0];
					return element;
				}
				else
					return widget.originalPage;
			},
			//#endregion
			//#region setValue
			setValue:				function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					element.text(value);
					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region getValue
			getValue:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.text();
			},
			//#endregion
			//#region val
			val:					function()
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

interface JQuery
{
	pane:
	{
		():																JQuery;
		(options: Widget.Pane.Options):									JQuery;
		(method: 'close'):												JQueryPromise<void>;
		(method: 'canSave'):											boolean;
		(method: 'save'):												JQueryPromise<void>;
		(method: 'open'):												JQuery;
		(method: 'activate'):											JQuery;
		(method: 'deactivate'):											JQuery;
		(method: 'refresh'):											JQuery;
		(method: 'showElement'):										JQuery;
		(method: 'friendlyName',	format?: string):					string;
		(method: 'title'):												JQuery;
		(method: 'toolbar'):											JQuery;
		(method: 'origin'):												Widget.Page.Widget;
		(method: 'origin',			page: Widget.Page.Widget):			JQuery;

		(...args: any[]):												any;
	}
}

interface JQueryElizaNamespace
{
	pane: JQueryUI.Widget;
}
