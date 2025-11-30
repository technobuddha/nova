namespace Widget.ComponentInserter
{
	export interface MenuItem
	{
		text:			string;
		hotKey:			string;
		visible:		boolean;
		enabled:		boolean;
		components:		Array<ModuleComponents.ModuleComponent>;
		preview:		JQuery;
		insertAfter?:	boolean;
		operation:		string;
	}

	export interface Options extends Widget.Inserter.Options
	{
		module?:																								() => Modules.Module;
		id?:																									string;
	}

	export interface Widget extends Widget.Inserter.Widget
	{
		options:																								Options;
		value:																									ModuleComponents.ModuleComponent |	Array<ModuleComponents.ModuleComponent>

		_openMenu():																							void;
		_menuButton(menu: MenuItem):																			JQuery;
		_menu(moduleType: string, mcOptions: Widget.ModuleComponent.Options):									Array<MenuItem>;
		_menuPaste(moduleType: string):																			Array<MenuItem>;
		_animateProperties(menus: Array<MenuItem>):																any;
		_executeMenuItem(menu: MenuItem):																		void;
		_preparePaste(menu: MenuItem, modules?: Array<Modules.Module>):											void;
		_createInserter(options: Widget.Inserter.Options):														JQuery;

		insertBefore(component: ModuleComponents.ModuleComponent | Array<ModuleComponents.ModuleComponent>):	void;
		removeBefore():																							void;
		removeAfter():																							void;

		_componentAdded(newElement: JQuery):																	void;
		_removeBefore(element: JQuery):																			void;
		_removeAfter(element: JQuery):																			void;
	}

	$.widget
	(	'eliza.componentInserter',
		$.eliza.inserter,
		<Widget>
		{
			//#region _create
			_create:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();
				widget.value	= null;

				element
				.addClass('componentTnserter')
				;
			},
			//#endregion
			//#region override(undoable) _getStateValue
			_getStateValue:						function(operation)
			{
				let widget		= <Widget>this;

				return widget.value;
			},
			//#endregion
			//#region override(undoable) _setUndoStateValue
			_setUndoStateValue:					function(value, operation)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let module		= options.module();
				let mcOptions	= { module: options.module, pageState: widget.pageState.proxy, language: options.language };

				switch(operation)
				{
					case 'insertBefore':
					{
						_.each
						(	value,
							function(component: ModuleComponents.ModuleComponent)
							{
								component.removeFrom(module, widget.pageState, options.language);

								widget._removeBefore(element);
								widget._removeBefore(element);
							}
						);
						break;
					}

					case 'insertAfter':
					{
						_.each
						(	value,
							function(component: ModuleComponents.ModuleComponent)
							{
								component.removeFrom(module, widget.pageState, options.language);
								widget._removeAfter(element);
							}
						);
						break;
					}

					case 'removeBefore':
					{
						let	component	= value as ModuleComponents.ModuleComponent;
						let newElement: JQuery = null;
						component.insertInto(module, widget.pageState, options.language);
						element.before
						(	widget._createInserter($.extend({ id: component.ID }, mcOptions)),
							newElement = component.widget(mcOptions)
						);
						widget._componentAdded(newElement);

						break;
					}

					case 'removeAfter':
					{
						let	component	= value as ModuleComponents.ModuleComponent;

						component.insertInto(module, widget.pageState, options.language);
						let newElement: JQuery = component.widget(mcOptions);
						element.after(newElement);
						widget._componentAdded(newElement);
						break;
					}
				}
			},
			//#endregion
			//#region override(undoable) _setRedoStateValue
			_setRedoStateValue:					function(value, operation)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let module		= options.module();
				let mcOptions	= { module: options.module, pageState: widget.pageState.proxy, language: options.language };

				switch(operation)
				{
					case 'insertBefore':
					{
						_.each
						(	value,
							function(component: ModuleComponents.ModuleComponent)
							{
								component.insertInto(module, widget.pageState, options.language);
								let newElement: JQuery = null;
								element.before
								(	widget._createInserter($.extend({ id: component.ID }, mcOptions)),
									newElement = component.widget(mcOptions)
								);
								widget._componentAdded(newElement);
							}
						);
						break;
					}

					case 'insertAfter':
					{
						_.each
						(	value,
							function(component: ModuleComponents.ModuleComponent)
							{
								component.insertInto(module, widget.pageState, options.language);
								let newElement: JQuery = component.widget(mcOptions);
								element.after(newElement);
								widget._componentAdded(newElement);
							}
						);
						break;
					}

					case 'removeBefore':
					{
						let	component	= value as ModuleComponents.ModuleComponent;

						component.removeFrom(module, widget.pageState, options.language);
						widget._removeBefore(element);
						widget._removeBefore(element);
						break;
					}

					case 'removeAfter':
					{
						let	component	= value as ModuleComponents.ModuleComponent;

						component.insertInto(module, widget.pageState, options.language);
						widget._removeAfter(element);
						break;
					}
				}
			},
			//#endregion
			//#region _onClick
			_onClick:							function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isEditable)
				{
					if(!element.hasClass('open'))
						widget._openMenu();
				}
			},
			//#endregion
			//#region _onFocus
			_onFocus:							function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isEditable)
				{
					if(element.is(':last-child') && !element.hasClass('open'))
						widget._openMenu();
				}
			},
			//#endregion
			//#region _onBlur
			_onBlur:							function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('open').children('.content').stop().empty().removeAttr('style');
			},
			//#endregion
			//#region _onKeydown
			_onKeydown:							function(event)
			{
				let widget	= <Widget>this;
				if (!widget.isEditable)
					return;
				let element	= widget.element;

				if(event.which === Keycode.escape				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
				{
					event.preventDefault();
					element.trigger('blur');
				}
				else
				if(element.hasClass('open'))
				{
					let menu		= element.find('.inserterMenu');
					let items		= menu.children();
					let highlight	= items.filter('.ui-state-highlight').first();
					let index		= items.index(highlight);
					let length		= items.length;

					if
					(
						event.which === Keycode.arrowDown			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
						event.which === Keycode.arrowRight			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
					)
					{
						event.preventDefault();
						index += 1;
						if(index >= length)	index -= length;
						if(index <  0     ) index += length;
						items.removeClass('ui-state-highlight').eq(index).addClass('ui-state-highlight').trigger('highlight');
					}
					else
					if
					(
						event.which === Keycode.arrowUp				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
						event.which === Keycode.arrowLeft			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
					)
					{
						event.preventDefault();
						index -= 1;
						if(index >= length)	index -= length;
						if(index <  0     ) index += length;
						items.removeClass('ui-state-highlight').eq(index).addClass('ui-state-highlight').trigger('highlight');
					}
					else
					if(event.which >= Keycode.a && event.which <= Keycode.z && !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
					{
						event.preventDefault();
						let key = String.fromCharCode(event.which).toUpperCase();

						element.children('.content').children('.inserterMenu').children().each
						(	function()
							{
								if($(this).attr('hotKey') === key && !($(this).hasClass('ui-state-disabled')))
								{
									$(this).trigger('click');
								}
							}
						);
					}
					else
					if
					(
						event.which === Keycode.space				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
						event.which === Keycode.enter				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
					)
					{
						event.preventDefault();
						highlight.trigger('click');
					}
				}
				else
				{
					if
					(
						event.which === Keycode.space				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
						event.which === Keycode.enter				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
					)
					{
						event.preventDefault();
						widget._openMenu();
						return;
					}
				}
			},
			//#endregion
			//#region _createInserter
			_createInserter:							function(options)
			{
				return $('<div>').assemblyComponentInserter(options);
			},
			//#endregion
			//#region _openMenu
			_openMenu:						function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let	module		= options.module();
				let moduleType	= module.$type;
				let content		= element.children('.content');

				element.removeClass('hover').addClass('open');

				if(moduleType === 'InboundModule')
				{
					if(element.closest('.assembly').hasClass('endOfCampaignMessage'))
						moduleType	= 'EndOfCampaignMessage';
				}
				else
				if(moduleType === 'OutboundModule')
				{
					if(element.closest('.assembly').hasClass('answeringMachine'))
						moduleType	= 'AnsweringMachine';
				}

				let mcOptions	= { pageState: widget.pageState.proxy, module: options.module };
				let	menus		= _.filter
				(	_.concat
					(	widget._menu(moduleType, mcOptions),
						widget._menuPaste(moduleType)
					),
					(menu) => menu.visible
				);

				content.stop().empty()
				.animate
				(	widget._animateProperties(menus),
					() =>
					{
						let	v:		 JQuery;
						let im:		JQuery;
						let final	= function()
						{
							v.animate
							(	{ height: content.height() - im.height() },
								function()
								{
									v.removeAttr('style').removeClass('viewing-animation').addClass('viewing');
									im.children().first().addClass('ui-state-highlight').trigger('highlight');
								}
							);
						};

						content
						.append
						(	v = $('<div class="viewing-animation">')
							.on
							(	'click',
								function(event)
								{
									event.preventDefault();
									event.stopPropagation();
									element.trigger('blur');
								}
							)
						)
						.append
						(	im = $('<div class="inserterMenu">')
							.append( _.map(menus, (menu) => widget._menuButton(menu)) )
						);

						if(element.closest('.assembly').children('.scroller').is(':scrollable'))
							content.scrollintoview( { duration: 100, complete: final } );
						else
							final();
					}
				)
				;

				window.getSelection().removeAllRanges();
			},
			//#endregion
			//#region _menuButton
			_menuButton:					function(menu)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let content	= element.children('.content');
				let text	= menu.text;
				let	pos		= text.toUpperCase().indexOf(menu.hotKey);
				let html	= $('<div>');
				if(pos >= 0)
				{
					if(pos > 0)
						html.append( $('<span>').text(text.substr(0, pos)));
					html.append( $('<u>').text(menu.text.substr(pos, 1)));
					if(pos <= text.length)
						html.append( $('<span>').text(text.substr(pos+1)));
				}
				else
					html.text(text);

		return	$('<div class="ui-state-default">')
				.addClass(menu.enabled ? null : 'ui-state-disabled')
				.attr('hotKey',	menu.hotKey)
				.append(html)
				.on
				(	'click',
					function(event)
					{
						event.stopPropagation();
						event.preventDefault();

						if(!($(this).hasClass('ui-state-disabled')))
						{
							if(menu.operation === 'paste')
							{
								let application	= widget.pageState.application;
								let	clip		= InternalClipboard.paste();

								if(_.isEmpty(clip.modules))
								{
									widget._preparePaste(menu);
									widget._executeMenuItem(menu);
								}
								else
								{
									_.each(_.keys(clip.modules), (moduleID) => { if(application.getReferenceByID(+moduleID)) { delete clip.modules[moduleID]; } });

									if(_.isEmpty(clip.modules))
									{
										widget._preparePaste(menu);
										widget._executeMenuItem(menu);
									}
									else
									{
										let size			= _.size(clip.modules);
										let	fakeClipboard	= new InternalClipboard.Clipboard(_.values(clip.modules), clip.application);
										widget.pageState.page.applicationPage
										(	'pasteModules',
											false,
											fakeClipboard,
											`There ${'is'.quantity(size)} ${size} ${'Module Component'.quantity(size)} on the clipboard.  Pasting requires importing ${'module'.quantity(size)} ${'it'.quantity(size)} ${'reference'.quantity(size)}.`
										)
										.done
										(	function(modules)
											{
												widget._preparePaste(menu, modules);
												widget._executeMenuItem(menu);
											}
										);
									}
								}
							}
							else
								widget._executeMenuItem(menu);
						}
					}
				)
				.on
				(	'highlight',
					function()
					{
						let preview	=	$('<div>').append(menu.preview.clone());
						preview.find('[tabindex]').removeAttr('tabindex');
						preview.find('[contenteditable]').removeAttr('contenteditable');
						preview.find('[errorID]').removeAttr('errorID');
						preview.find('.moduleComponentMenu').remove();

						content.children('.viewing').empty().append(preview.html());
					}
				)
				.on
				(	'mouseover',
					function()
					{
						if(!$(this).hasClass('ui-state-disabled'))
						{
							$(this).parent().children().removeClass('ui-state-highlight');
							$(this).addClass('ui-state-highlight').trigger('highlight');
						}
					}
				);
			},
			//#endregion
			//#region _menuPaste
			_menuPaste:					function(moduleType)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let module		= options.module();
				let	enabled		= false;
				let preview		= $();
				let components	= new Array<ModuleComponents.ModuleComponent>();

				if(InternalClipboard.type === 'moduleComponents')
				{
					let clip				= InternalClipboard.paste();
					let parentElement		= element.closest('.moduleComponent');
					let parentComponent		= parentElement.length ? parentElement.moduleComponent('getValue') : null;
					let pageState			= new PageState(null);
					let mcOptions			= { pageState: pageState.proxy, module: options.module } as Widget.ModuleComponent.Options;
					pageState.application	= Applications.deserialize(clip.application);
					enabled					= true;

					_.each
					(	clip.items,
						function(item)
						{
							let component	= ModuleComponents.deserialize(item);
							component.newID();

							enabled	= enabled && component.allowedIn(module, parentComponent);

							if
							(	InternalClipboard.hostname !== location.hostname
							||	(module instanceof Modules.VoiceModule && clip.voiceTalent !== module.VoiceTalents[element.closest('.assembly').attr('lang')])
							)
							{
								component.unbind();
							}

							component.translate(element.closest('.assembly').attr('lang') || 'XX', pageState.application);

							preview	= preview.add($('<div>').assemblyComponentInserter($.extend({ id: 'B' + component.ID }, mcOptions))).add( component.widget(mcOptions) );
							components.push(component);
						}
					);
				}

		return	[
					{
						text:		'Paste',
						hotKey:		'P',
						visible:	true,
						enabled:	enabled,
						components:	components,
						preview:	preview,
						operation:	'paste',
					}
				];
			},
			//#endregion
			//#region _executeMenuItem
			_executeMenuItem:					function(menu)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let module		= options.module();
				let mcOptions	= { pageState: widget.pageState.proxy, module: options.module, language: options.language } as Widget.ModuleComponent.Options;
				let widgets		= $();

				widget.value	= menu.components;
				widget.do
				(	(menu.insertAfter ? 'insertAfter' : 'insertBefore'),
					function()
					{
						if(menu.insertAfter)
						{
							_.each(menu.components, (component) => widgets = widgets.add(component.widget(mcOptions)));

							element.after(widgets);
						}
						else
						{
							_.each(menu.components, (component) =>
							{
								widgets = widgets
									.add(widget._createInserter($.extend({ id: 'B' + component.ID }, mcOptions)))
									.add(component.widget(mcOptions));
							});

							element.before(widgets);
						}

						_.each
						(	menu.components,
							function(component)
							{
								component.insertInto(module, widget.pageState, element.closest('.assembly').attr('lang'));
							}
						);

						widgets.each(function() { if($(this).hasClass('moduleComponent')) $(this).moduleComponent('inserted'); });
					}
				);

				element.trigger('update');

				widgets.focusNext();
			},
			//#endregion
			//#region _preparePaste
			_preparePaste:							function(menu, modules)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let replace		= _.fromPairs(_.map(modules, (m) => [ m.BasedOnCopy, m.ModuleId ])) as NumberDictionary<number>;

				_.each
				(	menu.components,
					function(component)
					{
						component.replaceModuleReferences(replace);
					}
				);
			},
			//#endregion
			//#region add and remove support
			/**
			 * Called after creating a JQuery element with a component to notify the parent.
			 * @param newElement 
			 * @returns {} 
			 */
			_componentAdded:	function(newElement: JQuery)
			{
				newElement.parent().closest('.moduleComponent').triggerHandler('childAdded');
			},
			/**
			 * Ensures that the modulecomponent is removed and its parent gets notified.
			 * @param element 
			 * @returns {} 
			 */
			_removeBefore: function(element: JQuery)
			{
				let toRemove = element.prev();
				let container: JQuery = null;
				if (toRemove.hasClass('moduleComponent'))
					container = toRemove.parent().closest('.moduleComponent');
				toRemove.remove();
				if (container)
					container.triggerHandler('childRemoved');
			},
		
			/**
			 * Ensures that the modulecomponent is removed and its parent gets notified.
			 * @param element 
			 * @returns {} 
			 */
			_removeAfter: function(element: JQuery)
			{
				let toRemove = element.next();
				let container: JQuery = null;
				if (toRemove.hasClass('moduleComponent'))
					container = toRemove.parent().closest('.moduleComponent');
				toRemove.remove();
				if (container)
					container.triggerHandler('childRemoved');
			},
			//#endregion
			//#region undo
			undo:						function(state)
			{
				let widget		= <Widget>this;
				widget.value	= state.value;

				widget._setUndoState(state);
				return state;
			},
			//#endregion
			//#region redo
			redo:						function(state)
			{
				let widget		= <Widget>this;
				widget.value	= state.value;

				widget._setRedoState(state);
				return state;
			},
			//#endregion
			//#region insertBefore
			insertBefore:						function(component)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let components	= _.isArray(component) ? component : [ component ];
				let module		= options.module();
				let mcOptions	= { pageState: widget.pageState.proxy, module: options.module, language: options.language } as Widget.ModuleComponent.Options;
				let widgets		= $();

				widget.value	= components;
				widget.do
				(	'insertBefore',
					function()
					{
						let newElement: JQuery = null;
						_.each(components, (component) => {
							widgets = widgets
								.add($('<div>').assemblyComponentInserter($.extend({ id: component.ID }, mcOptions)))	//!! SHOULD THIS BE the same inserter as widget? If so, use widget._createInserter
								.add(newElement = component.widget(mcOptions));
									widget._componentAdded(newElement);

							}
						);
						element.before(widgets);

						_.each
						(	components,
							function(component)
							{
								component.insertInto(module, widget.pageState, element.closest('.assembly').attr('lang'));
							}
						);
					}
				);

				element.trigger('update');
			},
			//#endregion
			//#region removeBefore
			removeBefore:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let module	= options.module();
				let lang	= element.closest('.assembly').attr('lang');
				let before	= element.prev();

				if(before.length && before.hasClass('moduleComponent'))
				{
					let	value	= before.moduleComponent('getValue') as ModuleComponents.ModuleComponent;

					widget.value	= value;
					widget.do
					(	'removeBefore',
						function()
						{
							value.removeFrom(module, widget.pageState, lang);

							widget._removeBefore(element);
							widget._removeBefore(element);
						}
					);
				}
			},
			//#endregion
			//#region removeAfter
			removeAfter:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let module	= options.module();
				let lang	= element.closest('.assembly').attr('lang');
				let after	= element.next();

				if(after.length && after.hasClass('moduleComponent'))
				{
					let	value	= after.moduleComponent('getValue') as ModuleComponents.ModuleComponent;

					widget.value	= value;
					widget.do
					(	'removeAfter',
						function()
						{
							value.removeFrom(module, widget.pageState, lang);
						}
					);

					widget._removeAfter(element);
				}
			},
			//#endregion


		}
	);
}

interface JQueryElizaNamespace
{
	componentInserter(options?: Widget.ComponentInserter.Options, element?: JQuery): Widget.ComponentInserter.Widget;
}

interface JQuery
{
	inserter(...args: any[]):		any;
}
