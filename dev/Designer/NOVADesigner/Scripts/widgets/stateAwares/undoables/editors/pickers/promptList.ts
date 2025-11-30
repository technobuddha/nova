namespace Widget.PromptList
{
	import SelectionInfo	= Widget.Editor.SelectionInfo;

	export interface Options extends Widget.Picker.Options
	{
		markable?:					boolean;
		dynamicContent?:			boolean;
		staticPlaceholder?:			string;
		dynamicPlaceholder?:		string;
		multiline?:					boolean;

		choices?:					Array<string>;

		// these are passed through to the dynamicPrompt widget.
		alternation?:				boolean;
		constant?:					boolean;
		parameter?:					boolean;
		promptBuilder?:				boolean;
		schedule?:					boolean;
		synthesized?:				boolean;
		variable?:					boolean;

	}

	export interface Widget extends Widget.Picker.Widget
	{
		options:																		Options;

		_passthroughOptions(create?:boolean):											Widget.Prompt.Options;
		_passthroughStaticOptions(create?:boolean):										Widget.StaticPrompt.Options;
		_passthroughDynamicOptions(create?:boolean):									Widget.DynamicPrompt.Options;
		_advance(lineBreaks?: boolean):													boolean;
		_retreat(lineBreaks?: boolean):													boolean;
		_index():																		void;
		_removeDyanmicPromptIfEmpty():													void;
		_removeDynamicPrompt():															void;
		_characterCount():																number;
		_captureSelectedText():															string;
		_insertClipboard(text: string, container: JQuery, offset: number):				void;
		_applicationPropertiesUpdated():												void;

		functionKey(keycode: number):													void;
		setValue(value: PromptLists.PromptList):										JQueryPromise<any>;
		getValue():																		PromptLists.PromptList;
		getText():																		string;
		setText(value: string):															void;
	}

	$.widget
	(	'eliza.promptList',
		$.eliza.picker,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				markable:			true,
				dynamicContent:		true,
				staticPlaceholder:	null,
				dynamicPlaceHolder:	null,
				multiline:			true,

				choices:			null,

				pickMenuClass:		'pickMenu promptListMenu',
			},
			_setOption:					function(key, value)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let original	= _.clone(widget.options) as Options;

				widget._super(key, value);

				if(key === 'staticPlaceholder')
					element.children('[type=staticPrompt]').staticPrompt('option', 'placeholder', value);
				else
				if(key === 'dynamicPlaceholder')
					element.children('[type=dynamicPrompt]').dynamicPrompt('option', 'placeholder', value);
				else
				if(key === 'markable')
				{
					if(original.markable !== value)
					{
						if(value)
						{
							//TODO figure out which class do put on this thing...
							element.addClass('unmarked').removeClass('unmarkable');
						}
						else
						{
							element.removeClass('unmarked marked unbound partially').addClass('unmarkable');
							widget.setValue(widget.getValue().unbind().unmark());
						}
					}
				}
			},
			_setOptions:	function(values)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let dyn			= options.dynamicContent;

				widget._super(values);

				element.children().each
				(	function()
					{
						switch($(this).attr('type'))
						{
							case 'staticPrompt':
							{
								$(this).staticPrompt('option', widget._passthroughStaticOptions(false));
								break;
							}

							case 'dynamicPrompt':
							{
								$(this).dynamicPrompt('option', widget._passthroughDynamicOptions(false));
								break;
							}
						}
					}
				);

				if(!options.dynamicContent && dyn)
				{
					element.children().each
					(	function()
						{
							Errors.clear($(this));
						}
					);
					let text	= element.getText();

					element.empty()
					.append( new Prompts.StaticPrompt({ Text: text }).widget(widget._passthroughStaticOptions()) );
				}
			},
			//#endregion
			//#region _create
			_create:								function()
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				let element			= widget.element;

				widget._super();

				if(widget.pageState)
				{
					widget.pageState
					.on
					(	'APPLICATION:propertiesUpdated',
						function()
						{
							if(element.closest('.modulePane').length)
								widget._applicationPropertiesUpdated();
						}
					)
				}

				element
				.addClass('promptList')
				.addClass(options.markable ? 'unmarked' : 'unmarkable')
				.attr('characterCount', '0')
				.attr('characterLimit', 'less')
				.data('hasFocus', false)
				.empty()
				.append( new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()) )
			},
			//#endregion
			//#region override(picker) _onFocus
			_onFocus:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(!element.data('ignoreFocusEvents'))
				{
					widget._super(event, ui);

					$('.caret').removeClass('caret').trigger('caretout');
					if(!options.markable || element.hasClass('unmarked'))
					{
						let focusNode	= document.getSelection().focusNode;

						if($(focusNode).parent().closest('.promptList')[0] === element[0])		//Check to see if the selection in within this element, if not move caret to beginning
						{
							if(focusNode.nodeType === Node.TEXT_NODE)
								focusNode	= focusNode.parentNode;

							$(focusNode).addClass('caret').trigger('caretin');
						}
						else
						{
							element.children().first().caret(0);
							element.children().first().addClass('caret').trigger('caretin');
						}
					}
					else
					{
						let selection	= document.getSelection();
						let range		= document.createRange();

						let first		= element.children().first();
						let last		= element.children().last();

						if(first.children().length > 0)	first	= first.children().first().contents();
						if(last.children().length > 0)	last	= last.children().last().contents();

						range.setStart(first.get(0), 0);
						range.setEnd(last.get(0), last.text().length);
						selection.removeAllRanges();
						selection.addRange(range);
					}
				}
			},
			//#endregion
			//#region override(picker) _onBlur
			_onBlur:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!element.data('ignoreFocusEvents'))
				{
					widget._super(event, ui);

					element.children('.caret').removeClass('caret').trigger('caretout');
					element.children('[type=dynamicPrompt]').each
					(	function()
						{
							let dynamic	= $(this);

							if(dynamic.text().trim().length === 0)
							{
								let next	= dynamic.next();
								let prev	= dynamic.prev();

								Errors.clear(dynamic);
								dynamic.remove();
								while(prev.is('[type=separator]'))	prev = prev.prevRemove();
								while(next.is('[type=separator]'))	next = next.nextRemove();
								if(prev.is('[type=staticPrompt]') && next.is('[type=staticPrompt]'))
								{
									prev.text( prev.text() + next.text() );
									Errors.clear(next);
									next.remove();
								}
							}
						}
					);
				}
			},
			//#endregion
			//#region override(picker) _onEdit
			_onEdit:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);

				if(element.is(event.target))
				{
					if(widget.isEditable)
					{
						let cc = widget._characterCount();

						element.attr('characterCount', cc).attr('characterLimit', cc > 160 ? 'exceeded' : 'less');
					}

					element.children('.caret').trigger('edit');
				}
			},
			//#endregion
			//#region override(editor) _onUpdate
			_onUpdate:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);

				if(element.is(event.target))
				{
					widget.pageState.fire('PROMPT:updated');
				}
				else
				{
					event.stopPropagation();
					element.trigger('update');
				}
			},
			//#endregion
			//#region override(editor) _onCut
			_onCut:										function(event, ui)
			{
				let widget		= <Widget>this;

				widget.do
				(	function()
					{
						if(widget.isCollapsed)
							widget._selectAll();

						SystemClipboard.copy(event, widget._captureSelectedText())
						.done
						(	function()
							{
								widget._deleteSelection();
							}
						);
					}
				);
			},
			//#endregion
			//#region override(editor) _onCopy
			_onCopy:									function(event, ui)
			{
				let widget		= <Widget>this;

				if(widget.isCollapsed)
					widget._selectAll();

				SystemClipboard.copy(event, widget._captureSelectedText());
			},
			//#endregion
			//#region override(editor) _onPaste
			_onPaste:									function(event, ui)
			{
				let widget		= <Widget>this;

				widget.do
				(	function()
					{
						widget._getSelection();

						if (!widget.isCollapsed)
							widget._noRedirectDo(function()
							{
								widget._deleteSelection();
							});

						widget._getSelection();	// ensures _focus exists. Important when starting a new module component where focus was not assigned by a click or tab

						SystemClipboard.paste(event)
						.done
						(	function(text)
							{
								widget._insertClipboard(text.correctMSWord(), widget.focus.container, widget.focus.offset);
							}
						);
					}
				);
			},
			//#endregion
			//#region override(editor) _onMenuHover
			_onMenuHover:							function()
			{
				let widget	= <Widget>this;

				widget._getSelection();	// ensures _focus exists. Important when starting a new module component where focus was not assigned by a click or tab
				if(widget.focus.container.is('[type=dynamicPrompt]'))
					widget.focus.container.trigger('menuHover');
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:						function(readonly)
			{
				let widget = <Widget>this;
				let element = widget.element;

				widget._super(readonly);

				element.attr('tabindex', '0');
			},
			//#endregion
			//#region override(undoable) _checkIsEditable
			_checkIsEditable:						function(override = false, force = false)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(override || element.hasClass('marked'), force);
			},
			//#endregion
			//#region override(undoable) _setState
			_setState:									function(state, undo)
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				if(element.find('.caret'))
					element.find('.caret').removeClass('caret').trigger('caretout');
				element.find('[errorID]').each( function() { Errors.clear($(this)); } );
				element.empty();
				widget._super(state, undo);
			},
			//#endregion
			//#region override(editor) _functionKey
			_functionKey:								function(event)
			{
				let widget		= <Widget>this;

				if(event.which === Keycode.f8 || event.which === Keycode.f9)
				{
					event.stopImmediatePropagation();
					event.preventDefault();

					widget.functionKey(event.which);
				}
			},
			//#endregion
			//#region override(editor) _keypress
			_keypress:									function(event)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				if(element.hasClass('marked'))
				{
					if(event.which !== Keycode.tab)
						event.preventDefault();
				}
				else
				if(event.which === Charcode['['])
				{
					event.preventDefault();
					if(options.dynamicContent)
					{
						switch(widget.focus.container.attr('type'))
						{
							case 'staticPrompt':
							{
								let dynamic	= null;
								let text1	= widget.focus.container.text().slice(0, widget.focus.offset);
								let text2	= widget.focus.container.text().slice(widget.focus.offset, widget.focus.length);

								widget.focus.container.text(text1)
								.after( new Prompts.StaticPrompt({ Text: text2 }).widget(widget._passthroughStaticOptions()) )
								.after( new Prompts.Separator().widget() )
								.after( dynamic = new Prompts.DynamicPrompt().widget(widget._passthroughDynamicOptions()) )
								.after( new Prompts.Separator().widget() );
								dynamic.caret(0);
								widget._setCaretFocus();
								return;
							}
							case 'dynamicPrompt':
							{
								return;
							}
						}
					}
				}
				else
				if(event.which === Charcode[']'])
				{
					event.preventDefault();
					if(options.dynamicContent)
					{
						switch(widget.focus.container.attr('type'))
						{
							case 'staticPrompt':
							{
								return;
							}
							case 'dynamicPrompt':
							{
								widget._advance(false);
								widget.focus.container.caret(0);
								widget._setCaretFocus();
								return;
							}
						}
					}
				}
				else
					widget._super(event);
			},
			//#endregion
			//#region override(editor) _moveNextCharacter
			_moveNextCharacter:							function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset >= widget.focus.length)
					widget._advance(true);
				else
					widget._super();
			},
			//#endregion
			//#region override(editor) _movePrevCharacter
			_movePrevCharacter:							function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset <= 0)
					widget._retreat(true);
				else
					widget._super();
			},
			//#endregion
			//#region override(editor) _moveNextWord
			_moveNextWord:								function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset >= widget.focus.length)
					widget._advance(true);
				else
					widget._super();
			},
			//#endregion
			//#region override(edtior) _movePrevWord
			_movePrevWord:								function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset <= 0)
					widget._retreat(true);
				else
					widget._super();
			},
			//#endregion
			//#region override(editor) _moveEndOfLine
			_moveEndOfLine:								function()
			{
				let widget	= <Widget>this;

				while(widget.focus.container.next().length && widget.focus.container.next().attr('type') !== 'lineBreak')
					widget._advance(false);
				widget.focus.container.caret(widget.focus.length);
			},
			//#endregion
			//#region override(editor) _moveBeginOfLine
			_moveBeginOfLine:							function()
			{
				let widget	= <Widget>this;

				while(widget.focus.container.prev().length && widget.focus.container.prev().attr('type') !== 'lineBreak')
					widget._retreat(false);
				widget.focus.container.caret(0);
			},
			//#endregion
			//#region override(editor) _moveEnd
			_moveEnd:									function()
			{
				let widget	= <Widget>this;

				while(widget.focus.container.next().length)
					widget._advance(true);
				widget.focus.container.caret(widget.focus.length);
			},
			//#endregion
			//#region override(editor) _moveBegin
			_moveBegin:									function()
			{
				let widget	= <Widget>this;

				while(widget.focus.container.prev().length)
					widget._retreat(true);
				widget.focus.container.caret(0);
			},
			//#endregion
			//#region override(editor) _selectNextCharacter
			_selectNextCharacter:						function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset >= widget.focus.length)
				{
					let base	= $.extend({}, widget.anchor);

					widget._advance(true);
					widget.selection.collapse(base.node, base.offset);
					widget.selection.extend(widget.focus.node, 0);
				}
				else
					widget._super();
			},
			//#endregion
			//#region override(editor) _selectPrevCharacter
			_selectPrevCharacter:						function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset <= 0)
				{
					let base	= $.extend({}, widget.anchor);

					widget._retreat(true);
					widget.selection.collapse(base.node, base.offset);
					widget.selection.extend(widget.focus.node, widget.focus.length);
				}
				else
					widget._super();
			},
			//#endregion
			//#region override(editor) _selectNextWord
			_selectNextWord:							function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset >= widget.focus.length)
				{
					let base	= $.extend({}, widget.anchor);

					widget._advance(true);
					widget.selection.collapse(base.node, base.offset);
					widget.selection.extend(widget.focus.node, 0);
				}
				else
					widget._super();
			},
			//#endregion
			//#region override(editor) _selectPrevWord
			_selectPrevWord:							function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset <= 0)
				{
					let base	= $.extend({}, widget.anchor);

					widget._retreat(true);
					widget.selection.collapse(base.node, base.offset);
					widget.selection.extend(widget.focus.node, 0);
				}
				else
					widget._super();
			},
			//#endregion
			//#region override(editor) _selectEndOfLine
			_selectEndOfLine:							function()
			{
				let widget	= <Widget>this;
				let base	= $.extend({}, widget.anchor);

				while(widget.focus.container.next().length && widget.focus.container.next().attr('type') !== 'lineBreak')
					widget.focus.container	= widget.focus.container.next();
				widget.selection.collapse(base.node, base.offset);
				widget.selection.extend(widget.focus.node, widget.focus.length);
			},
			//#endregion
			//#region override(editor) _selectBeginOfLine
			_selectBeginOfLine:							function()
			{
				let widget	= <Widget>this;
				let base	= $.extend({}, widget.anchor);

				while(widget.focus.container.prev().length && widget.focus.container.prev().attr('type') !== 'lineBreak')
					widget.focus.container	= widget.focus.container.prev();
				widget.selection.collapse(base.node, base.offset);
				widget.selection.extend(widget.focus.node, 0);
			},
			//#endregion
			//#region override(edtior) _selectEnd
			_selectEnd:									function()
			{
				let widget	= <Widget>this;
				let base	= $.extend({}, widget.anchor);

				while(widget.focus.container.next().length)
					widget._advance(true);
				widget.selection.collapse(base.node, base.offset);
				widget.selection.extend(widget.focus.node, widget.focus.length);
			},
			//#endregion
			//#region override(editor) _selectBegin
			_selectBegin:								function()
			{
				let widget	= <Widget>this;
				let base	= $.extend({}, widget.anchor);

				while(widget.focus.container.prev().length)
					widget._retreat(true);
				widget.selection.collapse(base.node, base.offset);
				widget.selection.extend(widget.focus.node, 0);
			},
			//#endregion
			//#region override(editor) _selectAll
			_selectAll:									function()
			{
				let widget	= <Widget>this;

				while(widget.focus.container.prev().length)
					widget._retreat(true);
				let base	= $.extend({}, widget.anchor);

				while(widget.focus.container.next().length)
					widget._advance(true);
				widget.selection.collapse(base.node, 0);
				widget.selection.extend(widget.focus.node, widget.focus.length);
			},
			//#endregion
			//#region override(editor) _deleteNextCharacter
			_deleteNextCharacter:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isCollapsed)
				{
					widget._removeDyanmicPromptIfEmpty();

					while(widget.focus.offset >= widget.focus.length && widget.focus.container.next().length && widget._advance(false))
					{
						if(widget.focus.type === 'lineBreak')
						{
							widget.do
							(	function()
								{
									widget._removeDynamicPrompt();
									element.trigger('edit');
								}
							);
							return;
						}
					}

					if(widget.focus.offset < widget.focus.length)
					{
						widget.do
						(	function()
							{
								widget.focus.container
								.text( UI.normalizeText( widget.focus.text.slice(0, widget.focus.offset) + widget.focus.text.slice(widget.focus.offset + 1, widget.focus.length) ) )
								.caret(widget.focus.offset)
								;

								widget._removeDyanmicPromptIfEmpty();
								element.trigger('edit');
							}
						);
					}
					else
						widget._deleteAtEnd();
				}
				else
					widget._deleteSelection();
			},
			//#endregion
			//#region override(editor) _deletePrevCharacter
			_deletePrevCharacter:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isCollapsed)
				{
					widget._removeDyanmicPromptIfEmpty();

					while(widget.focus.offset <= 0 && widget.focus.container.prev().length && widget._retreat(false))
					{
						if(widget.focus.type === 'lineBreak')
						{
							widget.do
							(	function()
								{
									widget._removeDynamicPrompt();
									element.trigger('edit');
								}
							);
							return;
						}
					}

					if(widget.focus.offset > 0)
					{
						widget.do
						(	function()
							{
								widget.focus.container
								.text( UI.normalizeText(widget.focus.text.slice(0, widget.focus.offset - 1) + widget.focus.text.slice(widget.focus.offset, widget.focus.length) ) )
								.caret(widget.focus.offset-1)
								;

								widget._removeDyanmicPromptIfEmpty();
								element.trigger('edit');
							}
						)
					}
					else
						widget._deleteAtBeginning();
				}
				else
					widget._deleteSelection();
			},
			//#endregion
			//#region override(edtior) _deleteNextWord
			_deleteNextWord:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isCollapsed)
				{
					widget._removeDyanmicPromptIfEmpty();

					while(widget.focus.offset >= widget.focus.length && widget.focus.container.next().length && widget._advance(false))
					{
						if(widget.focus.type === 'lineBreak')
						{
							widget.do
							(	function()
								{
									widget._removeDynamicPrompt();
									element.trigger('edit');
								}
							);
							return;
						}
					}

					if(widget.focus.offset < widget.focus.length)
					{
						widget.do
						(	function()
							{
								let wOffset	= widget._scanNextWord();

								widget.focus.container
								.text( widget.focus.text = UI.normalizeText(widget.focus.text.slice(0, widget.focus.offset) + widget.focus.text.slice(wOffset, widget.focus.length)))
								.caret(widget.focus.offset)
								;

								widget._removeDyanmicPromptIfEmpty();
								element.trigger('edit');
							}
						);
					}
					else
						widget._deleteAtEnd();
				}
				else
					widget._deleteSelection();
			},
			//#endregion
			//#region override(editor) _deletePrevWord
			_deletePrevWord:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isCollapsed)
				{
					widget._removeDyanmicPromptIfEmpty();

					while(widget.focus.offset <= 0 && widget.focus.container.prev().length && widget._retreat(false))
					{
						if(widget.focus.type === 'lineBreak')
						{
							widget.do
							(	function()
								{
									widget._removeDynamicPrompt();
									element.trigger('edit');
								}
							);
							return;
						}
					}

					if(widget.focus.offset >= 0)
					{
						widget.do
						(	function()
							{
								let wOffset	= widget._scanPrevWord();

								widget.focus.container
								.text(UI.normalizeText(widget.focus.text.slice(0, wOffset) + widget.focus.text.slice(widget.focus.offset, widget.focus.length)))
								.caret(wOffset);

								widget._removeDyanmicPromptIfEmpty();
								element.trigger('edit');
							}
						)
					}
					else
						widget._deleteAtBeginning();
				}
				else
					widget._deleteSelection();
			},
			//#endregion
			//#region override(edtior) _deleteSelection
			_deleteSelection:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._index();	// may swap focus and _anchor
				let left	= widget.anchor;
				let right	= widget.focus;

				if(left.node === right.node)
				{
					widget.do
					(	function()
						{
							right.container
							.text( UI.normalizeText(left.text.slice(0, left.offset) + right.text.slice(right.offset, right.length)))
							.caret(left.offset)
							;

							widget._removeDyanmicPromptIfEmpty();
							element.trigger('edit');
						}
					)
				}
				else
				{
					widget.do
					(	function()
						{
							let	curr	= left.container.next();

							while(curr.length && !curr.is(right.container))
								curr	= curr.nextRemove();

							if
							(	(left.type === 'staticPrompt'  && right.type === 'staticPrompt')
							||	(left.type === 'dynamicPrompt' && right.type === 'dynamicPrompt')
							)
							{
								right.container
								.text( UI.normalizeText(left.text.slice(0, left.offset) + right.text.slice(right.offset, right.length)))
								.caret(left.offset)
								;

								left.container.remove();
								widget._removeDyanmicPromptIfEmpty();
							}
							else
							{
								left.container
								.text( UI.normalizeText(left.text  = left.text.slice(0, left.offset)))
								;

								right.container
								.text( UI.normalizeText(right.text = right.text.slice(right.offset, right.length)))
								;

								if(left.type === 'dynamicPrompt' && left.text === String.empty)
								{
									left.container	= left.container.prevRemove();
									while((left.text = UI.denormalizeText(left.container.text()), left.type = left.container.attr('type')) === 'separator')
										left.container = left.container.prevRemove();

									if(left.container.length === 0)
									{
										right.container.before(left.container = new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()));
										left.type	= 'staticPrompt';
									}
								}

								if(right.type === 'dynamicPrompt' && right.text === String.empty)
								{
									right.container = right.container.nextRemove();
									while((right.text = UI.denormalizeText(right.container.text()), right.type = right.container.attr('type')) === 'separator')
										right.container = right.container.nextRemove();

									if(right.container.length === 0)
									{
										left.container.after(right.container = new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()));
										right.type	= 'staticPrompt';
									}
								}

								if(left.type === 'staticPrompt'  && right.type === 'staticPrompt')
								{
									right.container
									.text( UI.normalizeText(left.text + right.text))
									.caret(left.text.length)
									;

									left.container.remove();
									widget._removeDyanmicPromptIfEmpty();
								}
								else
								if
								(	(left.type === 'staticPrompt' && right.type === 'dynamicPrompt')
								||	(left.type === 'dynamicPrompt' && right.type === 'staticPrompt')
								)
								{
									left.container.after(new Prompts.Separator().widget());
									left.container.caret(left.text.length);
								}
								else
								if(left.type === 'dynamicPrompt' && right.type === 'dynamicPrompt')
								{
									left.container.after
									(	new Prompts.Separator().widget(),
										new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()),
										new Prompts.Separator().widget()
									);
									left.container.caret(left.text.length);
								}
								else
								if(left.type === 'linebreak' && right.type === 'staticPrompt')
								{
									right.container.caret(0);
								}
								else
								if(left.type === 'staticPrompt' && right.type === 'linebreak')
								{
									left.container.caret(left.text.length);
								}
								else
								if(left.type === 'linebreak' && right.type === 'dynamicPrompt')
								{
									left.container.after
									(	new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()),
										new Prompts.Separator().widget()
									);
									right.container.caret(0);
								}
								else
								if(left.type === 'dynamicPrompt' && right.type === 'linebreak')
								{
									left.container.after
									(	new Prompts.Separator().widget(),
										new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions())
									);
									left.container.caret(left.text.length);
								}
								else
								if(left.type === 'linebreak' && right.type === 'linebreak')
								{
									let	sp	= new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions());

									left.container.after(sp);
									sp.caret(0);
								}
							}
							element.trigger('edit');
						}
					)
				}
				widget._getSelection();	// restores focus and anchor
			},
			//#endregion
			//#region override(picker) _enter
			_enter:										function(event)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				event.preventDefault();
				if(options.dynamicContent)
				{
					widget.do
					(	function()
						{
							switch(widget.focus.type)
							{
								case 'dynamicPrompt':
								{
									let list	= widget.getMenu().children('ul');
									let li		= list.find('li.ui-state-highlight').first();

									if(li.length === 0)
										li = list.find('li').first();
									if(li.length)
										widget.focus.container.text(li.text());
									widget._advance(false);
									widget.focus.container.caret(0);
									break;
								}
								case 'staticPrompt':
								{
									if(options.multiline)
									{
										let ltext		= widget.focus.text.slice(0, widget.focus.offset);
										let rtext		= widget.focus.text.slice(widget.focus.offset, widget.focus.length);
										let split		= new Prompts.StaticPrompt({ Text: rtext }).widget(widget._passthroughStaticOptions());

										widget.focus.container.text( UI.normalizeText(ltext) )
										.after( split )
										.after( new Prompts.LineBreak().widget(widget._passthroughOptions()) );
										split.caret(0);
									}
									break;
								}
							}
						}
					);
					return false;
				}
				else
				{
					element.focusNext();
					return true;
				}
			},
			//#endregion
			//#region override(picker) _arrowDown
			_arrowDown:							function(event)
			{
				let widget	= <Widget>this;

				widget._super(event);

				if(widget.focus.container.is('[type=dynamicPrompt]'))
					widget.focus.container.trigger('menuSelectionChanged');
			},
			//#endregion
			//#region override(picker) _arrowUp
			_arrowUp:							function(event)
			{
				let widget	= <Widget>this;

				widget._super(event);

				if(widget.focus.container.is('[type=dynamicPrompt]'))
					widget.focus.container.trigger('menuSelectionChanged');
			},
			//#endregion
			//#region override(picker) _tabForward
			_tabForward:								function(event)
			{
				let widget	= <Widget>this;

				switch(widget.focus.type)
				{
					case 'dynamicPrompt':
					{
						event.preventDefault();
						widget._advance(false);
						widget.focus.container.caret(0);
						return false;
					}
				}
				return true;
			},
			//#endregion
			//#region override(picker) _tabBackward
			_tabBackward:								function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				switch(widget.focus.type)
				{
					case 'dynamicPrompt':
					{
						event.preventDefault();
						let list	= widget.getMenu().children('ul');;
						let li		= list.find('li.ui-state-highlight').first();

						if(li.length === 0 && widget.focus.container.getText() !== '')
						{
							li = list.find('li.ui-priority-primary').first();
							if(li.length === 0)
								li = list.find('li').first();
						}
						if(li.length)
							widget.focus.container.text(li.text());
						widget._retreat(true);
						widget.focus.container.caret(0);
						break;
					}
				}
				return true;
			},
			//#endregion
			//#region override(picker) _assignValue
			_assignValue:								$.noop,
			//#endregion
			//#region override(picker) _menuClick
			_menuClick:									function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget.do
				(	function()
					{
						element.data('target').text( text ).trigger('edit').caret(0);
						if(options.choices)
							element.focusNext();
						else
						{
							widget._getSelection();
							widget._advance(false);
							widget.focus.container.caret(0);
							widget._setCaretFocus();
						}
					}
				);
			},
			//#endregion
			//#region _passthroughOptions
			_passthroughOptions:						function(create = true)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let pto:	Widget.Prompt.Options	= {};

				if(create)
					pto.pageState	= widget.pageState.proxy;

				return pto;
			},
			//#endregion
			//#region _passthroughStaticOptions
			_passthroughStaticOptions:					function(create = true)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				let pto:	Widget.StaticPrompt.Options	= { placeholder: _.defaultTo(options.staticPlaceholder, _.defaultTo(options.placeholder, 'Prompt')), choices: options.choices };

				if(create)
					pto.pageState	= widget.pageState.proxy;

				return pto;
			},
			//#endregion
			//#region _passthroughDynamicOptions
			_passthroughDynamicOptions:					function(create = true)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let pto		=
				{
					placeholder:	_.defaultTo(options.dynamicPlaceholder,	 'Definition'),
					alternation:	_.defaultTo(options.alternation,		true),
					constant:		_.defaultTo(options.constant,			true),
					parameter:		_.defaultTo(options.parameter,			true),
					promptBuilder:	_.defaultTo(options.promptBuilder,		true),
					schedule:		_.defaultTo(options.schedule,			false),
					synthesized:	_.defaultTo(options.synthesized,		true),
					variable:		_.defaultTo(options.variable,			true),
				} as Widget.DynamicPrompt.Options;

				if(create) pto.pageState	= widget.pageState.proxy;
				return pto;
			},
			//#endregion
			//#region _advance
			/**
			 *	Changes the focus to the first editable child after to focus
			 *	and establishes the caret on that child.
			 *	If on the first editable child, the focus is not changed.
			 *	Returns true if focus was changed.
			 */
			_advance:									function(lineBreaks)
			{
				let widget		= <Widget>this;
				let original	= $.extend({}, widget.focus);

				widget.focus.container	= widget.focus.container.next();
				while
				(	widget.focus.container.length &&
					(	widget.focus.type = widget.focus.container.attr('type'),
						widget.focus.type === 'separator' || (lineBreaks && widget.focus.type === 'lineBreak')
					)
				)
				{
					widget.focus.container = widget.focus.container.next();
				}

				if(widget.focus.container.length)
				{
					if(widget.focus.type !== 'lineBreak' && widget.focus.type !== 'separator')
					{
						if(widget.focus.container.length)
							widget.focus.container.caret(0);
						else
							original.container.caret(original.length);
						widget._getSelection();
					}
					return true;
				}
				else
				{
					widget.focus = original;
					return false;
				}
			},
			//#endregion
			//#region _retreat
			// Changes the focus to the first editable child prior to focus
			// and establishes the caret on that child.
			// If on the first editable child, the focus is not changed.
			// Returns true if focus was changed.
			_retreat:									function(lineBreaks)
			{
				let widget				= <Widget>this;
				let original			= $.extend({}, widget.focus);

				widget.focus.container	= widget.focus.container.prev();
				while
				(	widget.focus.container.length &&
					(	widget.focus.type = widget.focus.container.attr('type'),
						widget.focus.type === 'separator'  || (lineBreaks && widget.focus.type === 'lineBreak')
					)
				)
				{
					widget.focus.container = widget.focus.container.prev();
				}

				if(widget.focus.container.length)
				{
					if((widget.focus.type !== 'lineBreak') && (widget.focus.type !== 'separator'))
					{
						if(widget.focus.container.length)
							widget.focus.container.caret(widget.focus.container.getLength());
						else
							original.container.caret(0);
						widget._getSelection();
					}
					return true;
				}
				else
				{
					widget.focus = original;
					return false;
				}
			},
			//#endregion
			//#region _index
			_index:										function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.focus.index	= element.children().index(widget.focus.container);
				widget.anchor.index	= element.children().index(widget.anchor.container);
				//Insure that the anchor is to the left of the focus
				if(widget.focus.index < widget.anchor.index || (widget.focus.index === widget.anchor.index && widget.focus.offset < widget.anchor.offset))
				{
					//swap the two end nodes
					widget.focus.type		= [widget.anchor.type,			widget.anchor.type		= widget.focus.type][0];
					widget.focus.node		= [widget.anchor.node,			widget.anchor.node		= widget.focus.node][0];
					widget.focus.container	= [widget.anchor.container,		widget.anchor.container	= widget.focus.container][0];
					widget.focus.index		= [widget.anchor.index,			widget.anchor.index		= widget.focus.index][0];
					widget.focus.offset		= [widget.anchor.offset,		widget.anchor.offset	= widget.focus.offset][0];
					widget.focus.text		= [widget.anchor.text,			widget.anchor.text		= widget.focus.text][0];
					widget.focus.length		= [widget.anchor.length,		widget.anchor.length	= widget.focus.length][0];
				}
			},
			//#endregion
			//#region _removeDynamicPrompt
			_removeDynamicPrompt:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let	gonner	= widget.focus.container;
				let	next	= gonner.next();
				let prev	= gonner.prev();

				while(next.length && next.attr('type') === 'separator')
					next = next.nextRemove();

				while(prev.length && prev.attr('type') === 'separator')
					prev = prev.prevRemove();

				if(prev.length === 0 || prev.attr('type') !== 'staticPrompt')
					gonner.before(prev = new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()));

				if(next.length === 0 || next.attr('type') !== 'staticPrompt')
					gonner.before(next = new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()));

				let	textL	= (prev.staticPrompt('getValue') as Prompts.StaticPrompt).Text;
				let textR	= (next.staticPrompt('getValue') as Prompts.StaticPrompt).Text;

				gonner.remove();
				next.remove();
				prev.staticPrompt('setValue', new Prompts.StaticPrompt( { Text: textL + textR } ))
				prev.caret(textL.length);
				widget._getSelection();
				widget.closeMenu();
			},
			//#endregion
			//#region _removeDynamicPromptIfEmpty
			_removeDyanmicPromptIfEmpty:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._getSelection();

				if(widget.focus.text === String.empty)
				{
					if(widget.focus.type === 'dynamicPrompt')
					{
						widget._removeDynamicPrompt();
					}
				}
			},
			//#endregion
			//#region _characterCount
			_characterCount:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.pageState.application;
				let cc			= 0;

				element.children().each
				(	function()
					{
						let type = $(this).attr('type');

						if(type === 'staticPrompt' || type === 'markedNonSpokenPrompt' )
						{
							if($(this).text() !== String.nbsp)
								cc += $(this).text().length;
						}
						else
						if(type === 'dynamicPrompt' || type === 'markedSpokenPrompt')
						{
							if($(this).text() !== String.nbsp)
							{
								let name = $(this).text().toLowerCase().trim();

								if(name in application.Definitions)
									cc += application.Definitions[name].Length;
								else
									cc += 15;
							}
						}
						else
						if(type === 'lineSeparator' || type === 'markedLineSeparator')
						{
							cc += 1;
						}
						else
						if(type === 'separator')
						{
							cc += 1;
						}
						else
						if(type === 'markedStaticPrompt' || type === 'markedVariablePrompt')
						{
							$(this).children().each
							(	function()
								{
									let thisType = $(this).attr('type');

									if(thisType === 'textFragment')
									{
										cc += $(this).text().length;
									}
									else
									if(thisType === 'definitionFragment')
									{
										let name = $(this).text().toLowerCase().trim();

										if(name in application.Definitions)
											cc += application.Definitions[name].Length;
										else
											cc += 15;
									}
									else
									if(thisType === 'separator')
									{
										cc += 1;
									}
								}
							);
						}
					}
				);
				return cc;
			},
			//#endregion
			//#region _captureSelectedText
			// Returns the "output text" based on the current selection
			_captureSelectedText:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._getSelection();
				widget._index();	// may change _focus and anchor
				let copyText	= String.empty;

				if(!options.markable || element.hasClass('unmarked'))
				{
					if(widget.anchor.node === widget.focus.node)
						copyText	+= widget.anchor.text.slice(widget.anchor.offset, widget.focus.offset);
					else
					{
						copyText	+= widget.anchor.text.slice(widget.anchor.offset, widget.anchor.length);
						for(let i = widget.anchor.index + 1; i < widget.focus.index; ++i)
						{
							let node = widget.element.children().eq(i);

							copyText += node.unmarkedPrompt('captureText');
						}
						copyText	+= widget.focus.text.slice(0, widget.focus.offset);
						copyText	= copyText.replace(RegExp.nbsp, ' ');
					}
				}
				else
				{
					element.children().each( function() { copyText += $(this).prompt('captureText') } );
				}

				widget._getSelection();	// restores _focus and _anchor
				return copyText;
			},
			//#endregion
			//#region _insertClipboard
			// Injects the text at the insertion point.
			// Does not care about a selected area. If you want to deal with selected
			// area, first call _deleteSelection, then call this with the new insertion point.
			// * text - new text. It can contain tokens from _captureNodeText.
			//   		They will be converted to appropriate types, like dynamicprompt and linebreak.
			// * destination - An object compatible with focus and _anchor, with these fields:
			//		> container - The jquery element that will be modified.
			//		> offset - integer. Offset from the start of the container's text where
			// 			the insertion point is found, or left side of selection exists.
			//		> length - integer. The original text's length
			//		> type - string. Initial span's type, such as 'staticPrompt'.
			_insertClipboard:							function(text, container, offset)
			{
				let widget		= <Widget>this;
				let options		= widget.options;

				text			= text.replace(/(\r\n|\n\r|\n|\r|‖)/g, '¶');
				let ltext		= container.getText().slice(0, offset);
				let rtext		= container.getText().slice(offset);
				let type		= container.attr('type');

				for(let i = 0; i < text.length; ++i)
				{
					let c = text[i];

					switch(c)
					{
						case '[':
						{
							if(type === 'staticPrompt')
							{
								let ncontainer;

								$(container).unmarkedPrompt('releaseText', ltext);
								$(container).after
								(	new Prompts.Separator().widget(),
									ncontainer = new Prompts.DynamicPrompt().widget(widget._passthroughDynamicOptions())
								);
								ltext		= String.empty;
								container	= ncontainer;
								type		= 'dynamicPrompt';
							}
							break;
						}

						case ']':
						{
							if(type === 'dynamicPrompt')
							{
								let ncontainer;

								$(container).unmarkedPrompt('releaseText', ltext);
								$(container).after
								(	new Prompts.Separator().widget(),
									ncontainer = new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions())
								);
								ltext		= String.empty;
								container	= ncontainer;
								type		= 'staticPrompt';
								break;
							}
							break;
						}

						case '¶':
						{
							let ncontainer;

							$(container).unmarkedPrompt('releaseText', ltext);
							$(container).after
							(	new Prompts.LineBreak().widget(widget._passthroughOptions()),
								ncontainer = new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions())
							);

							if(type === 'dynamicPrompt')
							{
								$(container).after
								(	new Prompts.Separator().widget(),
									new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions())
								);
							}
							ltext		= String.empty;
							container	= ncontainer;
							type		= 'staticPrompt';
							break;
						}

						case '⦕':
						{
							ltext	+= c;
							for(++i; i < text.length; ++i)
							{
								let c = text[i];
								ltext += c;

								if(c === '⦖') break;
							}
							break;
						}

						default:
						{
							ltext	+= c;
							break;
						}
					}
				}

				$(container).text( UI.normalizeText(ltext + rtext) ).caret(ltext.length);
			},
			//#endregion
			//#region _applicationPropertiesUpdated
			_applicationPropertiesUpdated:				function()
			{
				let widget		= <Widget>this;
				let application	= widget.pageState.application;

				if(application instanceof Applications.SpeechApplication)
				{
					let value	= widget.getValue();

					if(value.IsMarked)
					{
						_.each
						(	value.List,
							function(prompt)
							{
								if(prompt instanceof Prompts.MarkedPromptBindable)
								{
									$.whenAll
									(	_.map
										(	prompt.Bindings,
											function(binding)
											{
												return $.Deferred<void>(function(defer)
												{
													if(binding.BoundAudioPrompt)
													{
														AudioPrompts.Service.get(binding.BoundAudioPrompt)
														.done
														(	function(audio)
															{
																if(!application.VoiceTalents.includes(audio.VoiceTalent))
																	binding.BoundAudioPrompt	= null;
																defer.resolve();
															}
														)
														.fail(defer.fail)
														;
													}
													else
														defer.resolve();
												}).promise();
											}
										)
									)
									.done
									(	function()
										{
											widget.setValue(value);
										}
									)
								}
							}
						);
					}
				}
			},
			//#endregion
			//#region override(editor) _escape
			_escape:									function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.preventDefault();
				let resolved	= widget.previousValue;
				let resolvedAsText = resolved ? resolved.getText() : '';
				let current = widget.getValue();

				if(current.getText() !== resolvedAsText)
				{
					widget.do
					(function(){
						widget.closeMenu();
						widget.setValue(resolved);
						element.trigger('edit');
						element.trigger('update');
					});
				}
			},
			//#endregion
			//#region override(picker) validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children('.dynamicPrompt').each( function() { $(this).dynamicPrompt('validate'); } );

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(picker) setValue
			setValue:									function(promptList)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				widget._setDirty(false);

				return $.Deferred<void>(function(defer)
				{
					if(_.isNil(promptList) || promptList instanceof PromptLists.PromptList)
					{
						if(element.find('.caret'))
							element.find('.caret').removeClass('caret').trigger('caretout');

						element.empty();

						if(promptList && promptList.List.length > 0)
						{
							if(promptList.IsMarked)
							{
								let first		= true;

								element.addClass('marked').removeClass('unmarked');

								_.each
								(	promptList.List,
									function(prompt)
									{
										if(!first && !(prompt instanceof Prompts.MarkedLineBreak))
											element.append(new Prompts.Separator().widget());

										element.append(prompt.widget(widget._passthroughOptions()));
										first = (prompt instanceof Prompts.MarkedLineBreak);
									}
								);
							}
							else
							{
								element.addClass(options.markable ? 'unmarked' : null).removeClass('marked');

								let last:		Prompts.Prompt			= new Prompts.StaticPrompt();
								let	prompts:	Array<Prompts.Prompt>	= [ last ];

								_.each
								(	promptList.List,
									function(prompt)
									{
										if(last instanceof Prompts.StaticPrompt)
										{
											if(prompt instanceof Prompts.StaticPrompt)
											{
												let text					= (last as Prompts.StaticPrompt).Text + prompt.Text;
												prompts[prompts.length - 1]	= last = new Prompts.StaticPrompt({ Text: text });
											}
											else
												prompts.push(last = prompt);
										}
										else
										{
											if(prompt instanceof Prompts.StaticPrompt)
												prompts.push(last = prompt);
											else
											{
												prompts.push(new Prompts.StaticPrompt())
												prompts.push(last = prompt);
											}
										}
									}
								);

								if(!(last instanceof Prompts.StaticPrompt))
									prompts.push(new Prompts.StaticPrompt());

								let first	= true;
								_.each
								(	prompts,
									function(prompt)
									{
										if(prompt instanceof Prompts.LineBreak)
										{
											element.append(prompt.widget(widget._passthroughOptions()));
											first = true;
										}
										else
										{
											if(!first)
												element.append(new Prompts.Separator().widget());

											if(prompt instanceof Prompts.DynamicPrompt)
												element.append(prompt.widget(widget._passthroughDynamicOptions()));
											else
												element.append(prompt.widget(widget._passthroughStaticOptions()));;
											first = false;
										}
									}
								);
							}
							let cc = widget._characterCount();

							element.attr('characterCount', cc).attr('characterLimit', cc > 160 ? 'exceeded' : 'less');
						}
						else
						{
							element
							.addClass(options.markable ? 'unmarked' : null)
							.removeClass('marked')
							.append( new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()) )
							;
						}

						widget._checkIsEditable();
						widget.validate();
						defer.resolve();
					}
				}).promise();
			},
			//#endregion
			//#region override(picker) getValue
			getValue:								function()
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				let element			= widget.element;
				let promptList		= new PromptLists.PromptList();
				promptList.IsMarked	= element.hasClass('marked');

				element.children().each
				(	function()
					{
						if($(this).attr('type') !== 'separator')
						{
							promptList.List.push($(this).prompt('getValue'));
						}
					}
				);
				promptList.cleanup();

				return promptList;
			},
			//#endregion
			//#region getText
			getText:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return _.join(_.map(element.children('.unmarkedPrompt'), (e) => $(e).unmarkedPrompt('captureText')), String.empty);
			},
			//#endregion
			//#region setText
			setText:								function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let contain	: JQuery;

				element.empty().append(contain = new Prompts.StaticPrompt().widget(widget._passthroughStaticOptions()));

				widget._insertClipboard(value, contain, 0);
			},
			//#endregion
			//#region functionKey
			functionKey:								function(keyCode)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.pageState.application;
				let page		= widget.pageState.page;

				if(widget.focus.type === 'dynamicPrompt')
				{
					let container	= widget.focus.container;
					let offset		= widget.focus.offset;

					widget.closeMenu();
					$('.caret').removeClass('caret').trigger('caretout');
					element.data('ignoreFocusEvents', true);

					(container.dynamicPrompt('functionKey', keyCode) as JQueryPromise<void>)
					.done
					(	function()
						{
							Delay
							(	function()
								{
									element.focus();
									if(widget.focus.text === container.dynamicPrompt('getText'))
										container.caret(offset);
									else
										container.caret(-1);

									container.addClass('caret').trigger('caretin').prompt('validate');
									element.data('ignoreFocusEvents', false);
								},
								150
							);
						}
					)
					.fail
					(	function()
						{
							Delay
							(	function()
								{
									element.focus();
									$('.caret').removeClass('caret').trigger('caretout');
									container.caret(offset);
									container.addClass('caret').trigger('caretin').prompt('validate');
									element.data('ignoreFocusEvents', false);
								},
								150
							);
						}
					);
				}
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	promptList: JQueryUI.Widget;
}

interface JQuery
{
	promptList:
	{
		(command: 'setValue'):						JQueryPromise<void>;
		(command: 'getValue'):						PromptLists.PromptList;
		(...args: any[]):							any;
	}
}

