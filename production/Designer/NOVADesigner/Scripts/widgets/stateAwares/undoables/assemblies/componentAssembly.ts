namespace Widget.ComponentAssembly
{
	import Value	= ModuleComponents.ModuleComponent;

	export interface Options extends Widget.Assembly.Options
	{
	}

	export interface Widget extends Widget.Assembly.Widget
	{
		options:																Options;

		_onTested():															void;
		_target(all?: boolean):													JQuery;
		_resolveGoTos(target: JQuery, clipboard: InternalClipboard.Clipboard):	InternalClipboard.Clipboard;

		setValue(components: Array<Value>):										JQueryPromise<void>;
		getValue():																Array<Value>;
		components():															JQuery;
	}

	$.widget
	(	'eliza.componentAssembly',
		$.eliza.assembly,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('componentAssembly')
				.append
				(	$('<div class="scroller">')
					.append($('<div class="gutter left">'))
					.append($('<div class="lane">'))
					.append($('<div class="gutter right">'))
				)
				.on('tested',	() => widget._onTested())
				;
			},
			//#endregion
			//#region _onTested
			_onTested:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let lane	= element.children('.scroller').children('.lane');
				let passed	= 0;
				let	failed	= 0;
				let total	= 0;

				lane.find('.moduleComponent').each
				(	function()
					{
						++total;
						if($(this).hasClass('passed'))	++passed;
						if($(this).hasClass('failed'))	++failed;
					}
				);

				if(passed === total)
					element.addClass('passed').removeClass('failed');
				else
				if(failed > 0)
					element.addClass('failed').removeClass('passed');
				else
					element.removeClass('passed failed');
			},
			//#endregion
			//#region override(undoable) _getState
			_getState:							$.noop,
			//#endregion
			//#region override(undoable) _setState
			_setState:							$.noop,
			//#endregion
			//#region _target
			_target:				function(all)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let target	= element.find('.target');
				let result	= $();

				if(target.length)
				{
					target.each
					(	function()
						{
							if($(this).parents('.moduleComponent.target').length === 0)
								result = result.add($(this));
						}
					);
				}
				else
				{
					target	= element.find('.moduleComponent.selected');
					if(target.length)
					{
						target.each
						(	function()
							{
								if($(this).parents('.moduleComponent.selected').length === 0)
									result = result.add($(this).addClass('target'));
							}
						);
					}
					else
					{
						if(all)
						{
							result = element.children('.scroller').children('.lane').children('.moduleComponent');
						}
					}
				}

				return result;
			},
			//#endregion
			//#region _resolveGoTos
			_resolveGoTos:							function(target, clip)
			{
				function resolveTarget(target: ModuleReferences.ModuleReference)
				{
						if(_.isNil(clip.modules))
							clip.modules		= {};
						clip.modules[target.Reference]	= (widget.pageState.page.applicationPage('getModule', target.Reference) as Modules.Module).serialize();
				}
				let widget	= <Widget>this;
				let element	= widget.element;

				target.find('.moduleComponent[type=goto]').addBack('.moduleComponent[type=goto]').each
				(	function()
					{
						let	moduleComponent:	ModuleComponents.ModuleComponent	= $(this).moduleComponent('getValue');

						if(moduleComponent instanceof ModuleComponents.GoTo)
						{
							resolveTarget(moduleComponent.Target);
						}
					}
				);
				target.find('.moduleComponent[type=moduleAction]').addBack('.moduleComponent[type=moduleAction]').each
				(	function()
					{
						let	moduleComponent:	ModuleComponents.ModuleComponent	= $(this).moduleComponent('getValue');

						if(moduleComponent instanceof ModuleComponents.ModuleAction)
						{
							if (moduleComponent.Target && moduleComponent.Target.Name)
							{
								resolveTarget(moduleComponent.Target);
							}
						}
					}
				);

				return clip;
			},
			//#endregion
			//#region override(assembly) cut
			cut:						function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let application		= widget.pageState.application;
				let module			= options.module();
				let pane			= element.closest('.pane');
				let target			= widget._target();
				let clip			= new InternalClipboard.Clipboard();

				if(module instanceof Modules.VoiceModule)
					clip.voiceTalent	= module.VoiceTalents[element.attr('lang')];
				clip.application	= widget.pageState.application.serialize();

				widget.do
				(	function()
					{
						for(let i = 0 ; i < target.length; i++)
						{
							let component		= $(target.get(i));
							let moduleComponent	= component.moduleComponent('getValue') as ModuleComponents.ModuleComponent;
							clip.items.push( moduleComponent.serialize() );
							clip	= widget._resolveGoTos(component, clip);
						}

						for(let i = target.length-1; i >= 0; --i)
						{
							let component		= $(target.get(i));
							component.moduleComponent('remove');
						}
						element.closest('.pane').pane('option', 'dirty', true);
					}
				);

				InternalClipboard.copy('moduleComponents', clip);
			},
			//#endregion
			//#region override(assembly) copy
			copy:						function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let module			= options.module();
				let pane			= element.closest('.pane');
				let target			= widget._target();
				let clip			= new InternalClipboard.Clipboard();

				if(module instanceof Modules.VoiceModule)
					clip.voiceTalent	= module.VoiceTalents[element.attr('lang')];
				clip.application	= widget.pageState.application.serialize();

				target.each
				(	function()
					{
						let	moduleComponent	=	$(this).moduleComponent('getValue') as ModuleComponents.ModuleComponent;
						clip.items.push( moduleComponent.serialize() );
					}
				);

				clip	= widget._resolveGoTos(target, clip);
				InternalClipboard.copy('moduleComponents', clip);
				element.find('.selected').removeClass('selected');
				pane.pane('toolbar');
			},
			//#endregion
			//#region override(assembly) remove
			remove:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let application		= widget.pageState.application;
				let module			= options.module();
				let pane			= element.closest('.pane');
				let target			= widget._target();

				widget.do
				(	function()
					{
						for(let i = target.length-1; i >= 0; --i)
							$(target.get(i)).moduleComponent('remove');;
						element.closest('.pane').pane('option', 'dirty', true);
					}
				);
			},
			//#endregion
			//#region override(assembly) selectAll
			selectAll:					function(setupUndo)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let pane			= element.closest('.pane');

				element.find('.selected').removeClass('selected');
				element.find('.moduleComponent').each
				(	function()
					{
						if($(this).parents('.selected').length === 0)
						{
							$(this).find('.selected').removeClass('selected');
							$(this).addClass('selected');
						}
					}
				)
				pane.pane('toolbar');
			},
			//#endregion
			//#region override(assembly) clearSelection
			clearSelection:			function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let pane			= element.closest('.pane');

				element.find('.selected').removeClass('selected');
				pane.pane('toolbar');
			},
			//#endregion
			//#region override(assembly) mark
			mark:					function()
			{
				let	widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.pageState.application;
				let target		= widget._target(true);
				let unmarked	= target.find('.promptList.unmarked').filter( function() { return $(this).find('[errorID]').length === 0; } );
				let count		= unmarked.length;

				if(count)
				{
					widget.do
					(	function()
						{
							return $.Deferred<void>(function(defer)
							{
								let dialog	= Dialogs.progress('Marking Prompts', count);

								unmarked.each
								(	function()
									{
										let that = this;

										Prompts.Service.markPrompt($(that).promptList('getValue'), application)
										.done
										(	function(result)
											{
												$(that).promptList('do', 'mark', () => $(that).promptList('setValue', result));
											}
										)
										.always
										(	function()
											{
												dialog.bump();
												if(--count <= 0)
												{
													dialog.close();
													element.closest('.pane').pane('option', 'dirty', true);
													defer.resolve();
												}
											}
										);
									}
								);
							}).promise();
						}
					);
				}
			},
			//#endregion
			//#region override(assembly) unmark
			unmark:					function()
			{
				let	widget		= <Widget>this;
				let element		= widget.element;
				let target		= widget._target(true);
				let unmarked	= target.find('.promptList.marked');
				let count		= unmarked.length;

				if(count)
				{
					widget.do
					(	function()
						{
							return $.Deferred<void>(function(defer)
							{
								let dialog		= Dialogs.progress('Unmarking Prompts', count);

								unmarked.each
								(	function()
									{
										let that = this;

										Prompts.Service.unmarkPrompt($(that).promptList('getValue'))
										.done
										(	function(result)
											{
												$(that).promptList('do', 'unmark', () => $(that).promptList('setValue', result));
											}
										)
										.always
										(	function(result)
											{
												dialog.bump();
												if(--count <= 0)
												{
													dialog.close();
													element.closest('.pane').pane('option', 'dirty', true);
													defer.resolve();
												}
											}
										);
									}
								);
							}).promise();
						}
					);
				}
			},
			//#endregion
			//#region override(assembly) autoBind
			autoBind:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let voiceTalent	= element.closest('.pane').find('[name=voiceTalent][lang=' + element.attr('lang') + ']').val();
				let target		= widget._target(true);
				let unbound		= target.find('.partially, .unbound');
				let count		= unbound.length;

				if(count)
				{
					widget.do
					(	function()
						{
							return $.Deferred<void>(function(defer)
							{
								let dialog		= Dialogs.progress('Auto-Binding Prompts', count);
								let bound		= 0;
								let notBound	= 0;
								let errors		= 0;

								unbound.each
								(	function()
									{
										let that = this;

										Prompts.Service.autoBind($(that).prompt('getValue'), voiceTalent)
										.done
										(	function(results)
											{
												$(that).closest('.promptList').promptList('do', 'bind', () => $(that).replaceWith(results.MarkedPrompt.widget($(that).prompt('option'))));
												bound		+= results.Bound;
												notBound	+= results.NotBound;
											}
										)
										.fail
										(	function()
											{
												errors++;
											}
										)
										.always
										(	function()
											{
												dialog.bump();
												if(--count <= 0)
												{
													dialog.close();
													Dialogs.message
													(	'Auto-Bind',
														$('<div>')
														.append
														(	bound		? $('<p>').text(`${bound} audio prompts bound.`)	: null,
															notBound	? $('<p>').text(`${notBound} had no match.`)		: null,
															errors		? $('<p>').text(`${errors} errors encountered.`)	: null
														)
													);
													element.closest('.pane').pane('option', 'dirty', true);
													defer.resolve();
												}
											}
										);
									}
								);
							}).promise();
						}
					);
				}
			},
			//#endregion
			//#region override(assembly) manualBind
			manualBind:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let target			= widget._target(true);

				if(target.length === 0)
					target	= element.addClass('target');

				widget.do
				(	function()
					{
				return	Dialogs.manualPromptBindingDialog
						(
							target.find('.prompt.bound, .prompt.partially, .prompt.unbound'),
							element.closest('.pane').find('[name=voiceTalent][lang=' + element.attr('lang') + ']').val(),
							widget.pageState.application as Applications.SpeechApplication
						)
						.done
						(	function()
							{
								element.closest('.pane').pane('option', 'dirty', true);
							}
						);
					}
				);
			},
			//#endregion
			//#region override(assembly) unbind
			unbind:						function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let target		= widget._target(true);
				let bound		= target.find('.partially, .bound');
				let count		= bound.length;

				if(count)
				{
					widget.do
					(	function()
						{
							let unbound		= 0;
							let errors		= 0;

							bound.each
							(	function()
								{
									$(this).closest('.promptList').promptList('do', 'unbind', () => $(this).replaceWith( ($(this).prompt('getValue') as Prompts.Prompt).unbind().widget($(this).prompt('option'))));
								}
							);

							Dialogs.message
							(	'Unbind',
								$('<div>')
								.append($('<p>').text(count + ' audio prompts unbound.'))
							);

							element.closest('.pane').pane('option', 'dirty', true);
						}
					);
				}
			},
			//#endregion
			//#region override(assembly) move
			//move:					function()
			//{
			//	let widget			= this;

			//	Delay
			//	(	function()
			//		{
			//			let element			= widget.element;
			//			let pane			= element.closest('.pane');
			//			let target			= element.find('.target');

			//			if(target.length === 0)
			//			{
			//				element.find('.moduleComponent.selected').each
			//				(	function()
			//					{
			//						if($(this).parents('.moduleComponent.selected').length === 0)
			//							$(this).addClass('target');
			//					}
			//				);
			//				target = element.find('.target');
			//			}
			//			element.trigger('do', 'move');
			//			element.find('.filter').remove();
			//			element.find('.filtered').removeClass('filtered');
			//			element.find('.selected').removeClass('selected');
			//			target.addClass('moving');
			//			let elements		= element.find('.moving');
			//			let firstElement	= elements.first();
			//			let lastElement		= elements.last();
			//			let moveUp			= null;
			//			let moveDown		= null;
			//			let moveRight		= null;
			//			let moveLeft		= null;

			//			function enableMove()
			//			{
			//				if(firstElement.prev('.moduleComponent').length)
			//					moveUp.removeClass('disabled');
			//				else
			//					moveUp.addClass('disabled');
			//				if(lastElement.next('.moduleComponent').length)
			//					moveDown.removeClass('disabled');
			//				else
			//					moveDown.addClass('disabled');
			//				if(firstElement.parent().closest('.moduleComponent').length > 0)
			//					moveLeft.removeClass('disabled');
			//				else
			//					moveLeft.addClass('disabled');
			//				let type = firstElement.prev('.moduleComponent').attr('type');

			//				if(type === 'loopBlock' || type === 'conditionBlock' || type === 'moduleCase' || type === 'otherwise')
			//					moveRight.removeClass('disabled');
			//				else
			//					moveRight.addClass('disabled');
			//				elements.each( function() { $(this).moduleComponent('validate'); } );
			//				firstElement.scrollintoview();
			//			}
			//			element
			//			.append
			//			(	$('<div class="move">')
			//				.append( $('<div class="overlay">') )
			//				.append
			//				(	$('<div class="control" tabindex="0">')
			//					.on
			//					(	'nodeInserted',
			//						function()
			//						{
			//							$(this).focus();
			//						}
			//					)
			//					.on
			//					(	'focus',
			//						function()
			//						{
			//							enableMove();
			//						}
			//					)
			//					.on
			//					(	'blur',
			//						function()
			//						{
			//							element.find('.moving').removeClass('moving');
			//							element.find('.move').remove();
			//							pane.pane('option', 'dirty', true);
			//						}
			//					)
			//					.on
			//					(	'keydown',
			//						function(event)
			//						{
			//							event.stopPropagation();
			//							event.preventDefault();
			//							if(event.which === Keycode.arrowUp			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
			//								moveUp.trigger('click');
			//							else
			//							if(event.which === Keycode.arrowRight		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
			//								moveRight.trigger('click');
			//							else
			//							if(event.which === Keycode.arrowDown		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
			//								moveDown.trigger('click');
			//							else
			//							if(event.which === Keycode.arrowLeft		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
			//								moveLeft.trigger('click');
			//							else
			//							if
			//							(
			//								event.which === Keycode.enter			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
			//								event.which === Keycode.space			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
			//								event.which === Keycode.escape			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
			//								event.which === Keycode.tab				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
			//								event.which === Keycode.tab				&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey)
			//							)
			//							{
			//								element.focusNext();
			//							}
			//						}
			//					)
			//					.append
			//					(	moveUp = $('<div class="direction up">')
			//						.on
			//						(	'click',
			//							function()
			//							{
			//								if(!$(this).hasClass('disabled'))
			//								{
			//									firstElement.prev().before(elements);
			//									enableMove();
			//								}
			//							}
			//						)
			//					)
			//					.append
			//					(	moveDown = $('<div class="direction down">')
			//						.on
			//						(	'click',
			//							function()
			//							{
			//								if(!$(this).hasClass('disabled'))
			//								{
			//									lastElement.next().after(elements);
			//									enableMove();
			//								}
			//							}
			//						)
			//					)
			//					.append
			//					(	moveRight = $('<div class="direction right">')
			//						.on
			//						(	'click',
			//							function()
			//							{
			//								if(!$(this).hasClass('disabled'))
			//								{
			//									firstElement.prev('.moduleComponent').find('[name=components]').first().children('.assemblyComponentInserter').first().before(elements);
			//									enableMove();
			//								}
			//							}
			//						)
			//					)
			//					.append
			//					(	moveLeft = $('<div class="direction left">')
			//						.on
			//						(	'click',
			//							function()
			//							{
			//								element.find('.destination').remove();
			//								if(!$(this).hasClass('disabled'))
			//								{
			//									firstElement.parent().closest('.moduleComponent').after(elements);
			//									enableMove();
			//								}
			//							}
			//						)
			//					)
			//				)
			//			);
			//		}
			//	);
			//},
			//#endregion
			//#region override(assembly) filter
			test:						function(profile)
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				element.children('.scroller').children('.lane').children('.moduleComponent').each
				(	function()
					{
						$(this).moduleComponent('test', profile);
					}
				);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:					function(components)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let module		= options.module();

				return $.Deferred<void>(function(defer)
				{
					let lane			= element.children('.scroller').children('.lane');
					let marker			= $('<div>').append( $('<img src="/Images/building.gif"/>') );
					let cIndex			= -1;

					lane.empty().append(marker);

					if(components)
					{
						let worker = function()
						{
							if(++cIndex < components.length)
							{
								let component	= ModuleComponents.deserialize(components[cIndex]);
								let w			= component.widget(widget._passthroughOptions());

								if(component)
								{
									marker.before
									(	$('<div>').assemblyComponentInserter($.extend({ id: 'B' + component.ID }, widget._passthroughOptions())),
										w
									);

									w.moduleComponent('inserted');
								}

								return true;
							}
							else
							{
								marker.replaceWith($('<div>').assemblyComponentInserter(widget._passthroughOptions()));
								defer.resolve();
								return false;
							}
						};

						widget.dispatch = Dispatcher.start(module.Name + ' (' + element.attr('lang') + ')', worker, options.priority);
					}
					else
					{
						lane.empty()
						.append( $('<div>').assemblyComponentInserter(widget._passthroughOptions()) )
						;

						defer.resolve();
					}
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let components	= new Array<ModuleComponents.ModuleComponent>();

				element.children('.scroller').children('.lane').children('.moduleComponent').each
				(	function()
					{
						components.push( $(this).moduleComponent('getValue') );
					}
				);

				return components;
			},
			//#endregion
			//#region components
			components:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.children('.scroller').children('.lane').children('.moduleComponent');
			},
			//#endregion
			//#region renameDefinition
			/**
			Definitions editors that rename a definition can have the assembly also rename that definition.
			*/
			renameDefinition: function(originalName: string, newName: string)
			{
				let changed = false;
				let widget	= this;
				let components = widget.components();
				components.each((index, el)=>{
					if ($(el).moduleComponent('renameDefinition', originalName, newName))
						changed = true;
				});
				if (changed)
					widget.element.closest('.pane').pane('option', 'dirty', true);

			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	componentAssembly(options?: Widget.ComponentAssembly.Options, element?: JQuery): Widget.ComponentAssembly.Widget;
}

interface JQuery
{
	componentAssembly:
	{
		():													JQuery;
		(options: Widget.ComponentAssembly.Options):		JQuery;
		(method: 'cut'):									JQuery;
		(method: 'copy'):									JQuery;
		(method: 'paste',	anchor: JQuery):				JQuery;

		(method: 'notifications'):							string[];

		(method: 'setValue',	object: any):				JQueryPromise<any>;
		(method: 'getValue'):								ModuleComponents.ModuleComponent[];
		(...args: any[]):									any;
	}
}
