namespace Widget.Page
{
	import Menu = Widget.PopupMenu.Menu;

	export interface EnsureSavedOptionsBag
	{
		message?:					string;
		exclude?:					string | string[];
		self?:						boolean;
		canSave?:					boolean;
		canDiscard?:				boolean;
	}

	export interface Options
	{
		title?:					string;
		dirty?:					boolean;
		icon?:					string;
		theme?:					string;
	}

	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:																Options;

		pageState:																PageState;
		closed:																	boolean;
		beingEdited:															StringDictionary<JQuery>;
		closing:																boolean;
		lastPane:																Widget.Pane.Widget;

		_onPaneActivated(event: JQueryEventObject, ui: any):					void;
		_onPaneDeactivated(event: JQueryEventObject, ui: any):					void;
		_onPaneClosed(event: JQueryEventObject, ui: any):						void;
		_onMenuClick(event: JQueryEventObject, ui: any, target: JQuery):		void;
		_userMenu():															Array<Menu>;
		_systemMenu():															Array<Menu>;
		_beforeClose():															JQueryPromise<void>;
		_close():																JQueryPromise<void>;
		_beforeSave():															JQueryPromise<void>;
		_save():																JQueryPromise<void>;
		_discardChanges():														JQueryPromise<void>;
		_renderToolbar(pane: Widget.Pane.Widget, tools: Array<Tools.Item>):		void;
		_updateToolbar(pane?: Widget.Pane.Widget):								void;
		_createToolbar():														Array<Tools.Item>;
		_installProtection():													void;
		_removeProtection():													void;

		close():																JQueryPromise<void>;
		canSave():																boolean;
		save():																	JQueryPromise<void>;
		ensureSaved(parameters: EnsureSavedOptionsBag):							JQueryPromise<void>;
		minimize():																void;
		maximize():																void;
		restore():																void;
		activate():																void;
		deactivate():															void;
		addPane(pane: JQuery, key: string):										JQuery;
		openPane(pane: JQuery, key: string):									JQuery;
		closePane(pane: JQuery):												void;
		returnPane(pane: JQuery):												void;
		showPane(pane: JQuery):													void;
		isDirty():																boolean;
		friendlyName(format?: string):											string;
	}

	$.widget
	(	'eliza.page',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:			String.empty,
				dirty:			false,
				icon:			'null',
				//toolbar:		[],
				// when assigned, this style sheet class is applied to the outermost container of
				// page and sheets and displays that use the pagestate,
				// allowing for a different appearance. versioning uses this.
				theme:			null
			},
			_setOption:		function(key, value)
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;
				let origTheme	= widget.options.theme;

				widget._super(key, value);

				//#region title
				if(key === 'title' || key === 'dirty')
				{
					element.children('.header').children('.title').attr('title', options.title).text( options.title ).toggleClass('dirty', options.dirty);

					if (key === 'dirty')
						Access.keepAlive();
				}
				//#endregion
				else
				if((key === 'theme') && (value !== origTheme))
				{
					element.removeClass(origTheme).addClass(value);
					widget.pageState.theme	= value;
				}
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let tabs;

				widget._super();

				widget.widgetEventPrefix	= 'page:';
				widget.beingEdited			= {};
				widget.closed				= false;
				widget.lastPane				= null;
				widget.pageState			= new PageState(widget).on('PAGE: editable PAGE:readonly PAGE:mode', () => { widget._updateToolbar(); });

				element
				.uniqueId()
				.addClass('page')
				.addClass('normal')
				.attr('tabindex', '0')
				//#region header
				.append
				(	$('<div class="header ui-widget-header">')
					.append
					(	$('<span class="ui-icon eliza-icon-menu">')
						.on('click',	function(event, ui) { widget._onMenuClick(event, ui, $(this)); } )

					)
					.append( $('<div class="title">').text(options.title) )
					.append
					(	$('<div class="controls">')
						//#region minimize
						.append
						(	$('<span class="ui-icon eliza-icon-minimize minimize">')
							.on
							(	'click',
								function(event)
								{
									Access.keepAlive();	// because stopPropagation prevents window.click from doing this

									event.stopPropagation();
									widget.minimize();
								}
							)
						)
						//#endregion
						//#region maximize
						.append
						(	$('<span class="ui-icon eliza-icon-maximize maximize">')
							.on
							(	'click',
								function(event)
								{
									Access.keepAlive();	// because stopPropagation prevents window.click from doing this

									event.stopPropagation();
									widget.maximize();
								}
							)
						)
						//#endregion
						//#region close
						.append
						(	$('<span class="ui-icon eliza-icon-close close">')
							.on
							(	'click',
								function(event)
								{
									Access.keepAlive();	// because stopPropagation prevents window.click from doing this

									event.stopPropagation();
									widget.close();
								}
							)
						)
						//#endregion
					)
					//#region click
					.on
					(	'click',
						function()
						{
							if(element.hasClass('minimized'))
								widget.restore();
						}
					)
					//#endregion
				)
				//#endregion
				//#region menu
				.append( $('<div class="menu eliza-widget-menu">') )
				//#endregion
				//#region toolbar
				.append( $('<div>').toolbar() )
				//#endregion
				//#region contents
				.append
				(	$('<div class="contents ui-widget-contents">')
					.append
					(	tabs = $('<div class="tabs">')
						.append( $('<ul>') )
						.tabs
						(
							{
								activate:	function(event, ui)
								{
									ui.newPanel.pane('activate');
									//TODO when the user clicks on the tab bar this is fine
									//however, when the pane in activated by pane('activate') it kicks off two module:activated events

									if(ui.newPanel.css('display') === 'block' && ui.newPanel.hasClass('ui-tabs-flex-fix')) ui.newPanel.css('display', 'flex');
								}
							}
						),
						$('<div class="divider">')
						.draggable
						(
							{
								axis:			'x',
								containment:	'parent',

							}
						)
						.on
						(	'drag',
							function(event, ui)
							{
								let parent		= $(this).parent();
								let split		= parent.children('.split');
								let pWidth		= parent.innerWidth();
								let pOffset		= parent.offset().left;
								let width		= pWidth - (ui.offset.left - pOffset);

								if(width < 300)				width	= 300;
								if(pWidth - width < 300)	width	= pWidth - 300;

								$(this).removeAttr('style');
								split.css({ 'width': width, 'max-width': width, 'min-width': width });
							}
						),
						$('<div class="split">')
						.append
						(	$('<div class="ui-widget-header ui-corner-all">')
							.append( $('<div class="title">').text('Flow Module') ),
							$('<div class="splitPane">')
						)

					)
				)
				//#endregion
				//#region on nodeInserted
				.on
				(	'nodeInserted',
					function()
					{
						if(element.is(':visible'))
							element.focus();
					}
				)
				//#endregion
				//#region on focusin mousedown
				.on
				(	'focusin mousedown',
					function()
					{
						if(!element.hasClass('active') && element.hasClass('normal'))
							widget.activate();
					}
				)
				//#endregion
				//#region on sized
				.on
				(	'sized',
					function(event)
					{
						if(element.is(event.target))
						{
							element.children('.contents').trigger('sized');
							element.find('.pane').trigger('sized');
						}
					}
				)
				//#endregion
				//#region on page:minimize
				.on
				(	'page:minimize',
					function()
					{
						element.addClass('minimized').removeClass('normal');

						if(element.hasClass('active'))
						{
							let victim	= element.closest('.manager').children('.page.normal:visible, .page.maximized:visible').first();

							if(victim.length)
								victim.page('activate');
							else
								widget.deactivate();
						}
					}
				)
				//#endregion
				//#region on page:maximize
				.on
				(	'page:maximize',
					function()
					{
						element.closest('.manager').children(`.page.normal:visible:not(#${element.prop('id')}), .page.maximized:visible:not(#${element.prop('id')})`).page('minimize');
						widget.restore();
					}
				)
				//#endregion
				//#region on page:restore
				.on
				(	'page:restore',
					function()
					{
						element.addClass('normal').removeClass('minimized');
						widget.activate();
					}
				)
				//#endregion
				//#region on page:beforeclose
				.on
				(	'page:beforeclose',
					function()
					{
						return widget._beforeClose();
					}
				)
				//#endregion
				//#region on pane:title
				.on
				(	'pane:title',
					function(event, ui)
					{
						element.find('.ui-tabs .ui-tabs-nav .ui-tabs-anchor[href="#' + $(event.target).prop('id') + '"]')
						.toggleClass('dirty', ui.dirty)
						.attr('title', ui.title)
						.text(ui.title);
					}
				)
				//#endregion
				//#region on pane:toolbar.render
				.on
				(	'pane:toolbar.render',
					function(event, ui)
					{
						widget._renderToolbar(ui.widget, ui.tools);
					}
				)
				//#endregion
				//#region on pane:toolbar.update
				.on
				(	'pane:toolbar.update',
					function(event, ui)
					{
						widget._updateToolbar(ui.widget);
					}
				)
				//#endregion
				.on('pane:activate',	(event, ui) => widget._onPaneActivated(event, ui))
				.on('pane:deactivate',	(event, ui) => widget._onPaneDeactivated(event, ui))
				.on('pane:closed',		(event, ui) => widget._onPaneClosed(event, ui))
				;

				//#region sortable
				element.find('.tabs .ui-tabs-nav')
				.sortable
				(
					{
						connectWith:	'.tabs ul',
						update:			function(event, ui)
						{
							if(ui.sender) //if the tab comes from another window...
							{
								let senderPane			= $(ui.item.children('a').attr('href'));
								let myIndex				= tabs.find('.ui-tabs-nav li').index(ui.item);

								if(senderPane.hasClass('active'))
									senderPane.pane('deactivate');

								ui.item.removeClass('ui-state-active ui-tabs-active');

								widget.activate();
								tabs.append(senderPane).tabs('refresh').tabs('option', 'active', myIndex);
								element.find('.pane.active:not(#' + senderPane.prop('id') + ')').pane('deactivate');
								senderPane.pane('activate');
							}
							else
							{
								tabs.tabs('refresh');
								let nav			= tabs.find('.ui-tabs-nav');
								let activeIndex	= tabs.tabs('option', 'active');

								if(activeIndex !== false)
									$(nav.children('li').eq(activeIndex).children('a').attr('href')).pane('activate');
							}
						}
					}
				);
				//#endregion

				$('.satellite').each(function() { $(this).satellite('pageCreated', widget.pageState.proxy()); });
				widget.pageState.theme	= options.theme;
			},
			//#endregion
			//#region _onPaneActivated
			_onPaneActivated:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let myTabs	= element.find('.ui-tabs');
				let ul		= myTabs.find('.ui-tabs-nav');
				let active	= ul.find('li').index( ul.find('li a[href=#' + $(event.target).prop('id') + ']').parent() );

				myTabs.tabs('option', 'active', active);
			},
			//#endregion
			//#region _onPaneDeactivated
			_onPaneDeactivated:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(element.children('.pane.open').length === 0)
					widget.activate();
			},
			//#endregion
			//#region _onPaneClosed
			// Notification from pane's close process to indicate close is happening.
			// Expects ui to contain a widget property with the pane widget that invoked this.
			_onPaneClosed:										function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!widget.closing)
				{
					element.find('.ui-tabs .ui-tabs-nav .ui-tabs-anchor[href="#' +  ui.widget.element.prop('id') + '"]').parent('li').remove();
					element.find('.ui-tabs').tabs('refresh').tabs('option', 'active:', -1);

					if(element.find('.pane.open').length === 0)
					{
						widget._renderToolbar(null, null);
					}
				}
			},
			//#endregion
			//#region _onMenuClick
			_onMenuClick:										function(event, ui, target)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let popup	= $('<ul>').popupMenu( { my: 'left top', at: 'left top', anchor: target, collision: 'flip' });
				let um		= widget._userMenu();
				let sm		= widget._systemMenu();

				event.stopPropagation();
				event.preventDefault();

				if(um && um.length)
				{
					_.each
					(	um,
						function(menu)
						{
							popup.popupMenu('addMenu', menu);
						}
					);
				}

				if(sm && sm.length)
				{
					if(um && um.length)
						sm[0].separator	= true;

					_.each
					(	sm,
						function(menu)
						{
							popup.popupMenu('addMenu', menu);
						}
					);
				}

				popup.focus();
			},
			//#endregion
			//#region _userMenu
			_userMenu:											$.noop,
			//#endregion
			//#region  _systemMenu:
			_systemMenu:										function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					{
						icon:		'eliza-icon-minimize',
						text:		'Minimize',
						enabled:	true,
						onClick:	() => widget.minimize()

					} as Menu,
					{
						icon:		'eliza-icon-maximize',
						text:		'Maximize',
						enabled:	!element.hasClass('maximized'),
						onClick:	() => widget.maximize()
					} as Menu,
					{
						icon:		'eliza-icon-close',
						text:		'Close',
						enabled:	true,
						onClick:	() => widget.close()
					} as Menu,
				];
			},
			//#endregion
			//#region _beforeClose
			/*	@description		Checks if there are conditions preventing the user from closing the page
				*	@returns {promise}	done: no issues
				*						fail: user cancels, there is a validation error.
				*/
			_beforeClose:				function()
			{
				let widget	= <Widget>this;

				return widget.ensureSaved( { canDiscard: true } );
			},
			//#endregion
			//#region _close
			_close:			function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				widget.closing	= true;

				return $.Deferred<void>(function(defer)
				{
					let jobs	= [];

					$.each
					(	widget.beingEdited,
						function(id, pane)
						{
							jobs.push
							(	pane.pane('option', 'callback', null).pane('close')
								.always
								(	function()
									{
										delete widget.beingEdited[id];
									}
								)
							);
						}
					);

					$.whenAll(jobs)
					.done
					(	function()
						{
							element.find('.pane.open').each
							(	function()
								{
									let pane	= $(this);

									if(pane.hasClass('active'))
										pane.pane('deactivate');

									let target	= pane.pane('origin');
									if(target)
										target.returnPane(pane);
									else
										pane.remove();
								}
							);

							element.disassemble();
							widget._trigger('closed', null, { widget: widget } );
							widget.pageState.fire('PAGE:closed');

							defer.resolve();
						}
					);
				}).promise();
			},
			//#endregion
			//#region _beforeSave
			/*
				*	@description		Prompts with unresolved errors dialog if needed, with only Cancel (no discard).
				*	@returns {promise}	done: no validation errors
				*						fail: user click cancel
				*/
			_beforeSave:			function()
			{
				return $.when<void>();
			},
			//#endregion
			//#region _save
			/*
				*	@description		low level method that handles the actual saving of the page
				*	@returns {promise}	done: the pane has been saved
				*						fail: an error has occured
				*/
			_save:					 function()
			{
				let widget	= <Widget>this;

				return $.whenAll
				(	_.map
					(	widget.beingEdited,
						function(pane: JQuery)
						{
							return pane.pane('option', 'dirty') ? pane.pane('save') : null;
						}
					)
				);
			},
			//#endregion
			//#region _discardChanges
			_discardChanges:			function()
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					widget._setOption('dirty', false);

					$.each
					(	widget.beingEdited,
						function(id, pane)
						{
							pane.pane('option', 'dirty', false);
						}
					);

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region _renderToolbar
			_renderToolbar:		function(pane, toolbar)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (!widget.closed)
					element.children('.toolbar').toolbar('render', pane, widget._createToolbar(), toolbar);
			},
			//#endregion
			//#region _updateToolbar
			_updateToolbar:			function(pane)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if (!widget.closed)
					element.children('.toolbar').toolbar('update', widget.lastPane = pane || widget.lastPane);
			},
			//#endregion
			//#region _createToolbar
			// Creates the array of toolbar buttons to draw when there are no panes
			// to populate the toolbar.
			_createToolbar:		function()
			{
				return [];
			},
			//#endregion
			//#region close
			/*
				*	@description		Handles the entire close process, including UI prompts
				*						saving and then actually closing.
				*	@returns {promise}	done: page has been closed
				*						fail: error occured or user canceled
				*/
			close:				function()
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					widget._beforeClose()
					.done
					(	function()
						{
							widget._close()
							.done
							(	function()
								{
									widget.closed = true;
									defer.resolve();
								}
							)
							.fail(defer.reject);
						}
					);
				}).promise();
			},
			//#endregion
			//#region canSave
			/*
				*	@description			Check to see if the page is ready to saveAs, by ensuring that all panes are savable
				*	@returns {boolean}		true: savable
				*/
			canSave:					function()
			{
				let widget	= <Widget>this;

				return _.every(_.values(widget.beingEdited), (pane) => { return pane.pane('canSave'); } );
			},
			//#endregion
			//#region saveAs
			/*	@description					Provides a full process for saving, including user prompts and actual saving.
				*									Use _save for the function that does the actual saving.
				*	@returns {promise}				done: beforesave and actual data saveAs are successful
				*									fail: user cancels or there is an error
				*/
			save:			function()
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					widget._beforeSave()
					.done
					(	function()
						{
							widget._save()
							.done(defer.resolve)
							.fail(defer.reject);
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region ensureSaved
			/*
				*	@description		Ensures that the page is saved
				*	@param {object}		parameters: key-value pairs for optional functionality
				*							message		{string}		Message to display to the user
				*							exclude		{string|array}	element id(s) that will not appear in the list of panes with errors
				*							self		{boolean}		include the page in the list of errors (default true)
				*							canSave		{boolean}		the user is allowed the option to saveAs (default true)
				*							canDiscard	{boolean}		the user is allowed the option to discard (default false)
				*	@returns {promise}	done: the page is saved
				*						fail: the page is not saved (user canceled, or error during saveAs/discard)
				*/
			ensureSaved:	function(parameters)
			{
				let widget		= <Widget>this;
				let options		= widget.options;

				return $.Deferred<void>(function(defer)
				{
					let messages	= $('<ul>');
					let hasErrors	= false;
					let hasUnsaved	= false;

					$.each
					(	widget.beingEdited,
						function(id, pane)
						{
							if(!parameters || !parameters.exclude || (_.isArray(parameters.exclude) ? !parameters.exclude.includes(id) : parameters.exclude !== id))
							{
								if(pane.pane('option', 'dirty'))
								{
									if(pane.pane('canSave'))
									{
										messages.append( $('<li>').text('There are unsaved changes in "' + pane.pane('friendlyName') + '".'));
									}
									else
									{
										messages.append( $('<li>').text('There are unresolved errors in "' + pane.pane('friendlyName') + '".'));
										hasErrors = true;
									}
									hasUnsaved	= true;
								}
							}
						}
					);

					if(!hasUnsaved && options.dirty && ('self' in parameters ? parameters.self : true))
					{
						messages.append( $('<li>').text('There are unsaved changes in "' + widget.friendlyName() + '".'));
						hasUnsaved	= true;
					}

					if(hasUnsaved)
					{
						let buttons	= [];

						if(!hasErrors && ('canSave' in parameters ? parameters.canSave : true))
							buttons.push( { action: 'save',		text: 'Save Changes',		icons: { primary: 'ui-icon-disk' }	});

						if(('canDiscard' in parameters ? parameters.canDiscard : false))
							buttons.push( { action: 'discard',	text: 'Discard Changes',	icons: { primary: 'ui-icon-trash' }	});

						if(parameters && parameters.message)
						{
							messages = $('<div>')
							.append( $('<p>').text(parameters.message) )
							.append( messages );
						}

						Dialogs.action
						(
							{
								title:		hasErrors ? 'Unresolved Errors' : 'Unsaved changes',
								message:	messages,
								buttons:	buttons
							}
						)
						.done
						(	function(action)
							{
								switch(action)
								{
									case 'save':
									{
										widget._save().done(defer.resolve).fail(defer.reject);
										break;
									}

									case 'discard':
									{
										widget._discardChanges().done(defer.resolve).fail(defer.reject);
										break;
									}
								}
							}
						)
						.fail(defer.reject);
					}
					else
						defer.resolve();
				}).promise();
			},
			//#endregion
			//#region minimize
			minimize:		function()
			{
				let widget	= <Widget>this;

				widget._trigger('minimize', null, { widget: widget });
			},
			//#endregion
			//#region maximize
			maximize:		function()
			{
				let widget	= <Widget>this;

				widget._trigger('maximize', null, { widget: widget });
			},
			//#endregion
			//#region restore
			restore:		function()
			{
				let widget	= <Widget>this;

				widget._trigger('restore', null, { widget: widget });
			},
			//#endregion
			//#region activate
			activate:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!element.hasClass('active'))
				{
					element.closest('.manager').find('.page.active:visible:not(#' + element.prop('id') + ')').page('deactivate');
					widget._trigger('activate', null, { widget: widget } );
					element.removeClass('inactive').addClass('active');
					widget.pageState.fire('PAGE:activated');

					element.find('.pane.active').pane('activate');
				}
			},
			//#endregion
			//#region deactivate
			deactivate:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!element.hasClass('inactive'))
				{
					widget._trigger('deactivate', null, { widget: widget } );
					element.removeClass('active').addClass('inactive');

					widget.pageState.fire('PAGE:deactivated');
				}
			},
			//#endregion
			//#region addPane
			addPane:				function(pane, key)
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				element.find('.ui-tabs').tabs('addPane', pane);

				pane.attr('key', key).pane('origin', widget).pane('open');
				widget.beingEdited[key]	= pane;

				return pane;
			},
			//#endregion
			////#region openPane
			openPane:			function(pane, key?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.addPane(pane, key);

				element.find('.ui-tabs').tabs('option', 'active', -1);

				Delay
				(	function()
					{
						element.trigger('sized').addClass('active').trigger('activate');
					}
				);
				return pane;
			},
			//#endregion
			//#region closePane
			closePane:			function(pane)
			{
				let widget			= <Widget>this;

				delete widget.beingEdited[pane.attr('key')];
				pane.remove();
			},
			//#endregion
			//#region returnPane
			returnPane:		function(pane)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('.ui-tabs').tabs('addPane', pane);
				pane.pane(element.find('.pane.active:not(#' + pane.prop('id') + ')').length === 0 ? 'activate' : 'deactivate');
			},
			//#endregion
			//#region showPane
			showPane:			function(pane)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!pane.hasClass('active'))
				{
					if(pane.hasClass('open'))
					{
						let tabs	= element.find('.tabs');
						let nav		= tabs.find('.ui-tabs-nav');
						let active	= nav.find('li').index(nav.find('li a[href=#' + pane.prop('id') + ']').parent());

						tabs.tabs('option', 'active', active);
					}
					else
						widget.openPane(pane, pane.attr('key'));
				}
			},
			//#endregion
			//#region isDirty
			isDirty:		function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let dirty	= options.dirty;

				_.each(widget.beingEdited, function(pane) { dirty = dirty || pane.pane('option', 'dirty'); });
				return dirty;
			},
			//#endregion
			//#region friendlyName
			friendlyName:	function(format?)
			{
				return 'Unknown';
			},
			//#endregion
			//#region protection
			_installProtection: function()
			{
				let widget	= <Widget>this;
				widget.element.append
				(	
					$('<div class="protection page">')
						.on('mousedown mouseup mouseover mousemove keydown keyup',
							function(event)
							{
								event.preventDefault();
								event.stopPropagation();
							})
				);

			},
			_removeProtection: function()
			{
				let widget	= <Widget>this;
				widget.element.find('.protection.page').remove();
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	page: JQueryUI.Widget;
}

interface JQuery
{
	page:
	{
		():																			JQuery;
		(options: Widget.Page.Options):												JQuery;
		(method: 'close'):															JQueryPromise<any>;
		(method: 'canSave'):														boolean;
		(method: 'save'):															JQueryPromise<any>;
		(method: 'ensureSaved',	parameters: Widget.Page.EnsureSavedOptionsBag):		JQueryPromise<any>;
		(method: 'minimize'):														JQuery;
		(method: 'maximize'):														JQuery;
		(method: 'restore'):														JQuery;
		(method: 'activate'):														JQuery;
		(method: 'deactivate'):														JQuery;
		(method: 'addPane',		pane: JQuery, key: string):							JQuery;
		(method: 'openPane',	pane: JQuery, key: string):							JQuery;
		(method: 'closePane',	pane: JQuery):										JQuery;
		(method: 'returnPane',	pane: JQuery):										JQuery;
		(method: 'showPane',	pane: JQuery):										JQuery;
		(method: 'isDirty'):														boolean;
		(method: 'friendlyName'):													string;

		(...args: any[]):															any;
	}
}
