namespace Widget.Editor
{
	/**
	  *	node		Node element containing the selcted item.
	  *	container	JQuery parent of node.
	  *	text		A copy of the container.text().  Being a copy, any edits to the actual HTML's text are not reflected here automatically.
	  *	offset		The offset into the text representing either the start or end of the selection.
	  *	length		The length of the text in the text field
	  *	index		Added by the _index() function to identify the order of the node amongst a list of child span tags that make up the editor.
	  */
	export interface SelectionInfo
	{
		node:					Node;
		container:				JQuery;
		text:					string;
		type:					string;
		offset:					number;
		length:					number;
		index:					number;
	}

	export interface Options extends Widget.Undoable.Options
	{
		required?:				boolean;
		pattern?:				string;
		patternMessage?:		string;
		title?:					string;
		label?:					string;
		placeholder?:			string;
		trim?:					boolean;
		upperCase?:				boolean;
		lowerCase?:				boolean;
		normalize?:				boolean;
		compressWhitespace?:	boolean;
		enableEdits?:			boolean;
	}

	export interface Widget extends Widget.Undoable.Widget
	{
		options:															Options;

		previousValue:														any;
		selection:															Selection;
		isCollapsed:														boolean;
		focus:																SelectionInfo;
		anchor:																SelectionInfo;

		_onFocus(event: JQueryEventObject, ui: any):						void;
		_onBlur(event: JQueryEventObject, ui: any):							void;
		_onClick(event: JQueryEventObject, ui: any):						void;
		_onEdit(event: JQueryEventObject, ui: any):							void;
		_onUpdate(event: JQueryEventObject, ui: any):						void;
		_onMouseup(event: JQueryEventObject, ui: any):						void;
		_onKeydown(event: JQueryEventObject, ui: any):						void;
		_onKeypress(event: JQueryEventObject, ui: any):						void;
		_onCut(event: JQueryEventObject, ui: any):							void;
		_onCopy(event: JQueryEventObject, ui: any):							void;
		_onPaste(event: JQueryEventObject, ui: any):						void;
		_getSelection():													void;
		_setCaretFocus():													void;
		_getSelectionInfo(node: Node, offset: number):						SelectionInfo;
		_scanNextWord():													number;
		_scanPrevWord():													number;
		_moveNextCharacter():												void;
		_movePrevCharacter():												void;
		_moveNextWord():													void;
		_movePrevWord():													void;
		_moveEndOfLine():													void;
		_moveBeginOfLine():													void;
		_moveEnd():															void;
		_moveBegin():														void;
		_selectNextCharacter():												void;
		_selectPrevCharacter():												void;
		_selectNextWord():													void;
		_selectPrevWord():													void;
		_selectEndOfLine():													void;
		_selectBeginOfLine():												void;
		_selectEnd():														void;
		_selectBegin():														void;
		_selectAll():														void;
		_deleteNextCharacter():												void;
		_deletePrevCharacter():												void;
		_deleteNextWord():													void;
		_deletePrevWord():													void;
		_deleteSelection():													void;
		_deleteAtBeginning():												void;
		_deleteAtEnd():														void;
		_functionKey(event: JQueryEventObject):								void;
		_keypress(event: JQueryEventObject):								void;
		_tabForward(event: JQueryEventObject):								boolean;
		_tabBackward(event: JQueryEventObject):								boolean;
		_enter(event: JQueryEventObject):									boolean;
		_enterShift(event: JQueryEventObject):								boolean;
		_arrowUp(event: JQueryEventObject):									void;
		_arrowDown(event: JQueryEventObject):								void;
		_openBracket(event: JQueryEventObject):								boolean;
		_closeBracket(event: JQueryEventObject):							boolean;
		_openBrace(event: JQueryEventObject):								boolean;
		_closeBrace(event: JQueryEventObject):								boolean;
		_escape(event: JQueryEventObject):									boolean;
		_beforeUpdate():													boolean;
		_setDirty(isDirty:boolean):											void;
		_processText(text: string):											string;
		_getText():															string;
		_setText(text: string):												JQuery;

		isDirty():															boolean;
	}

	$.widget
	(	'eliza.editor',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				required:			false,
				pattern:			null,
				title:				null,
				label:				null,
				placeholder:		null,
				trim:				false,
				upperCase:			false,
				lowerCase:			false,
				normalize:			true,
				compressWhitespace:	false,
				enableEdits:		true,
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(key === 'required')
				{
					if(value)
						element.attr('required', 'required');
					else
						element.removeAttr('required');
				}
				else
				if(key === 'pattern')
				{
					element.attr('pattern', value);
				}
				else
				if(key === 'title')
					element.attr('title', value);
				else
				if(key === 'label')
					element.attr('label', value);
				else
				if(key === 'placeholder')
					element.attr('placeholder', value);

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:							function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				widget._setOptions
				(
					{
						required:		_.defaultTo(options.required,		element.attr('required') === 'required'),
						pattern:		_.defaultTo(options.pattern,		element.attr('pattern')),
						label:			_.defaultTo(options.label,			element.attr('label')),
						title:			_.defaultTo(options.title,			element.attr('title')),
						placeholder:	_.defaultTo(options.placeholder,	element.attr('placeholder')),
					}
				);

				widget._super();
				widget._setDirty(false);

				element
				.uniqueId()
				.addClass('editor')
				.on('focus',		(event, ui) => widget._onFocus(event, ui))
				.on('blur',			(event, ui) => widget._onBlur(event, ui))
				.on('click',		(event, ui) => widget._onClick(event, ui))
				.on('edit',			(event, ui) => widget._onEdit(event, ui))
				.on('update',		(event, ui) => widget._onUpdate(event, ui))
				.on('mouseup',		(event, ui) => widget._onMouseup(event, ui))
				.on('keydown',		(event, ui) => widget._onKeydown(event, ui))
				.on('keypress',		(event, ui) => widget._onKeypress(event, ui))
				.on('cut',			(event, ui) => widget._onCut(event, ui))
				.on('copy',			(event, ui) => widget._onCopy(event, ui))
				.on('paste',		(event, ui) => widget._onPaste(event, ui))
				//#region on validate
				.on
				(	'validate',	//TODO NOVA-1334 deprecate the validate event
					function(event)
					{
						event.stopPropagation();
						widget.validate(null);
					}
				)
				//#endregion
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:						function(readonly)
			{
				let widget = <Widget>this;
				let element = widget.element;

				widget._super(readonly);

				if(readonly)
					element.removeAttr('tabindex').attr('contenteditable', 'false');
				else
					element.attr('tabindex', '0').attr('contenteditable', 'true');
			},
			//#endregion
			//#region overrride(undoable) _setState
			_setState:							function(state)
			{
				let widget	= <Widget>this;
				let prev = widget.previousValue;
				widget._super(state);
				widget.previousValue = widget.getValue();
				if (!_.isEqual(prev, widget.previousValue))
					widget.element.trigger('do');
			},
			//#endregion
			//#region _onFocus
			_onFocus:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.previousValue = widget.getValue();
			},
			//#endregion
			//#region _onBlur
			_onBlur:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let prev = widget.previousValue;
				widget.setValue(widget.getValue())
					.done(function()
					{
						widget.validate();

						if(!_.isEqual(prev, widget.getValue()))
						{
							if(widget._beforeUpdate())
								element.trigger('update');
						}
					});
			},
			//#endregion
			//#region _onClick
			_onClick:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.stopPropagation();
			},
			//#endregion
			//#region _onEdit
			_onEdit:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._setDirty(true);
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element = widget.element;

				widget.previousValue = widget.getValue();
			},
			//#endregion
			//#region _onMouseup
			_onMouseup:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.stopPropagation();
				if(event.which === MouseButton.left)
				{
					widget._getSelection();
					widget._setCaretFocus();
				}
			},
			//#endregion
			//#region _onKeydown
			_onKeydown:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(event.which !== Keycode.shift && event.which !== Keycode.ctrl && event.which !== Keycode.alt)
				{
					let lostFocus	= false;

					element.scrollintoview();
					widget._getSelection();

					if(widget.isEditable)
					{
						if(event.which === Keycode.tab				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							lostFocus = widget._tabForward(event);
						}
						else
						if(event.which === Keycode.tab				&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
						{
							lostFocus = widget._tabBackward(event);
						}
						else
						if(event.which === Keycode.enter			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							lostFocus = widget._enter(event);
						}
						else
						if
						(
							event.which === Keycode.enter			&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey) ||
							event.which === Keycode.enter			&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.enter			&& event.shiftKey && event.ctrlKey && !(event.altKey || event.metaKey)
						)
						{
							event.preventDefault();
							lostFocus = widget._enterShift(event);
						}
						else
						if(event.which === Keycode.arrowUp			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
							widget._arrowUp(event);
						else
						if(event.which === Keycode.arrowDown		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
							widget._arrowDown(event);
						else
						if(event.which === Keycode.openBracket		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
							lostFocus = widget._openBracket(event);
						else
						if(event.which === Keycode.closeBracket		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
							lostFocus = widget._closeBracket(event);
						else
						if(event.which === Keycode.openBracket		&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
							lostFocus = widget._openBrace(event);
						else
						if(event.which === Keycode.closeBracket		&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
							lostFocus = widget._closeBrace(event);
						else
						if(event.which === Keycode.escape			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
							lostFocus = widget._escape(event);
						else
						if(event.which === Keycode.arrowLeft		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._movePrevCharacter();
						}
						else
						if(event.which === Keycode.arrowLeft		&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectPrevCharacter();
						}
						else
						if(event.which === Keycode.arrowLeft		&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._movePrevWord();
						}
						else
						if(event.which === Keycode.arrowLeft		&& event.shiftKey && event.ctrlKey && !(event.altKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectPrevWord();
						}
						else
						if(event.which === Keycode.arrowRight	&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._moveNextCharacter();
						}
						else
						if(event.which === Keycode.arrowRight		&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectNextCharacter();
						}
						else
						if(event.which === Keycode.arrowRight		&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._moveNextWord();
						}
						else
						if(event.which === Keycode.arrowRight		&& event.shiftKey && event.ctrlKey && !(event.altKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectNextWord();
						}
						else
						if(event.which === Keycode.home				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._moveBeginOfLine();
						}
						else
						if(event.which === Keycode.home				&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectBeginOfLine();
						}
						else
						if(event.which === Keycode.home				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._moveBegin();
						}
						else
						if(event.which === Keycode.home				&& event.ctrlKey && event.shiftKey && !(event.altKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectBegin();
						}
						else
						if(event.which === Keycode.end				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._moveEndOfLine();
						}
						else
						if(event.which === Keycode.end				&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectEndOfLine();
						}
						else
						if(event.which === Keycode.end				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._moveEnd();
						}
						else
						if(event.which === Keycode.end				&& event.ctrlKey && event.shiftKey && !(event.altKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectEnd();
						}
						else
						if(event.which === Keycode.del				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._deleteNextCharacter();
						}
						else
						if(event.which === Keycode.del				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._deleteNextWord();
						}
						else
						if
						(
							event.which === Keycode.backspace		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.backspace		&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey)
						)
						{
							event.preventDefault();
							widget._deletePrevCharacter();
						}
						else
						if
						(
							event.which === Keycode.backspace		&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.backspace		&& event.ctrlKey && event.shiftKey && !(event.altKey || event.metaKey)
						)
						{
							event.preventDefault();
							widget._deletePrevWord();
						}
						else
						if(event.which === Keycode.a				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._selectAll();
						}
						else
						if
						(
							event.which === Keycode.c				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey)	||
							event.which === Keycode.ins				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey)	||
							event.which === Keycode.x				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey)	||
							event.which === Keycode.del				&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey)	||
							event.which === Keycode.v				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey)	||
							event.which === Keycode.ins				&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey)
						)
						{
							return;	//We ignore the keyboard shortcuts for cut/copy/paste so that the clipboard event will fire
						}
						else
						if
						(
							event.which === Keycode.f1				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f2				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f3				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f4				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f5				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f6				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f7				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f8				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f9				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f10				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f11				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.f12				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
						)
						{
							widget._functionKey(event);
							lostFocus = true;
						}
						else
						if
						(
							event.which === Keycode.z				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.y				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.ins				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.pageUp			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.pageUp			&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey) ||
							event.which === Keycode.pageDown		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.pageDown		&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey) ||
							event.which === Keycode.arrowUp			&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey) ||
							event.which === Keycode.arrowDown		&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey)
						)
						{
							event.preventDefault();
						}
					}

					if(!lostFocus)
						widget._setCaretFocus();
				}
			},
			//#endregion
			//#region _onKeypress
			_onKeypress:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isEditable)
				{
					widget.do
					(	function()
						{
							widget._getSelection();
							if (!widget.isCollapsed)
								widget._noRedirectDo(function()
								{
									widget._deleteSelection();
								});
							widget._keypress(event);
						}
					);
				}
				else
				{
					event.stopPropagation();
					if(event.which !== Keycode.tab)
						event.preventDefault();
				}
			},
			//#endregion
			//#region _onCut
			_onCut:								function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.do
				(	function()
					{
						if(widget.isCollapsed)
							widget._selectAll();

						let lOffset	= widget.anchor.offset;
						let rOffset	= widget.focus.offset;
						if(rOffset < lOffset)
							rOffset	= [ lOffset, lOffset = rOffset ][0];

						return SystemClipboard.copy(event, UI.denormalizeText(widget.anchor.text.slice(lOffset, rOffset)))
						.done
						(	function()
							{
								widget._deleteSelection();
								widget.validate();
							}
						);
					}
				);
			},
			//#endregion
			//#region _onCopy
			_onCopy:							function(event, ui)
			{
				let widget	= <Widget>this;

				if(widget.isCollapsed)
					widget._selectAll();

				let lOffset	= widget.anchor.offset;
				let rOffset	= widget.focus.offset;
				if(rOffset < lOffset)
					rOffset	= [ lOffset, lOffset = rOffset ][0];

				SystemClipboard.copy(event, UI.denormalizeText(widget.anchor.text.slice(lOffset, rOffset)));
			},
			//#endregion
			//#region _onPaste
			_onPaste:							function(event, ui)
			{
				let widget		= <Widget>this;

				if(widget.isEditable)
				{
					widget._getSelection();

					widget.do
					(	function()
						{
							if (!widget.isCollapsed)
								widget._noRedirectDo(function()
								{
									widget._deleteSelection();
								});

							let container	= widget.focus.container;

							if(container)
							{
								let offset	= widget.focus.offset;
								let length	= widget.focus.length;
								let ltext	= UI.denormalizeText(container.text().slice(0, offset));
								let rtext	= UI.denormalizeText(container.text().slice(offset, length));

								return SystemClipboard.paste(event)
								.done
								(	function(text)
									{
										text	= text.correctMSWord();

										$(container).text(UI.normalizeText(ltext + text + rtext)).caret((ltext+text).length);
										$(widget.focus.container).trigger('edit');
										widget.validate();
									}
								);
							}
						}
					);
				}
			},
			//#endregion
			//#region _getSelection
			_getSelection:						function()
			{
				let widget				= <Widget>this;

				widget.selection		= document.getSelection();
				widget.isCollapsed		= widget.selection.isCollapsed;
				widget.focus			= {} as SelectionInfo;
				widget.anchor			= {} as SelectionInfo;

				if
				(	widget.selection.focusNode							// sometimes there is no focus
				&&	widget.selection.focusNode.nodeValue !== '‖'		// linebreaks cannot accept focus		//TODO NOVA-1335
				)
				{
					widget.focus	= widget._getSelectionInfo(widget.selection.focusNode,  widget.selection.focusOffset);
					widget.anchor	= widget._getSelectionInfo(widget.selection.anchorNode, widget.selection.anchorOffset);
				}
			},
			//#endregion
			//#region _getSelectionInfo
			_getSelectionInfo:					function(node, offset)
			{
				let cc = <SelectionInfo>{ node: node };

				while(cc.node.nodeType !== Node.TEXT_NODE)
				{
					if(cc.node.firstChild === null)
					{
						let textNode		= document.createTextNode('');

						cc.node.appendChild(textNode);
						cc.node	= textNode;
					}
					else
						cc.node	= cc.node.firstChild;
				}

				cc.container	= $(cc.node.parentNode);
				cc.text			= cc.container.text();
				cc.type			= cc.container.attr('type');
				cc.offset		= offset;
				cc.length		= cc.text.length;
				if(cc.offset > cc.length)
					cc.offset = cc.length;
				return cc;
			},
			//#endregion
			//#region _setCaretFocus
			_setCaretFocus:							function()	//TODO NOVA-1335 'linebreak' is an element of PromptList.
			{
				let widget	= <Widget>this;

				widget._getSelection();
				let caret	= $('.caret');
				if(widget.focus.container)
				{
					if(widget.focus.type !== 'lineBreak')
					{
						if(!caret.is(widget.focus.container))
						{
							caret.removeClass('caret').trigger('caretout');
							widget.focus.container.addClass('caret').trigger('caretin');
						}
					}
				}
				else
					caret.removeClass('caret').trigger('caretout');
			},
			//#endregion
			//#region _scanNextWord
			_scanNextWord:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let wOffset	= widget.focus.offset;

				if(wOffset < widget.focus.length)																							++wOffset;
				while(wOffset < widget.focus.length && (widget.focus.text[wOffset] === ' ' || widget.focus.text[wOffset] === String.nbsp))	++wOffset;
				while(wOffset < widget.focus.length && (widget.focus.text[wOffset] !== ' ' && widget.focus.text[wOffset] !== String.nbsp))	++wOffset;
				while(wOffset < widget.focus.length && (widget.focus.text[wOffset] === ' ' || widget.focus.text[wOffset] === String.nbsp))	++wOffset;

				return wOffset;
			},
			//#endregion
			//#region _scanPrevWord
			_scanPrevWord:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let wOffset	= widget.focus.offset;

				if(wOffset > 0)																								--wOffset;
				while(wOffset > 0 && (widget.focus.text[wOffset] === ' ' || widget.focus.text[wOffset] === String.nbsp))	--wOffset;
				while(wOffset > 0 && (widget.focus.text[wOffset] !== ' ' && widget.focus.text[wOffset] !== String.nbsp))	--wOffset;

				return wOffset;
			},
			//#endregion
			//#region _moveNextCharacter
			_moveNextCharacter:					function()
			{
				let widget	= <Widget>this;

				if(!widget.isCollapsed)
					document.getSelection().collapseToEnd();
				else
				if(widget.focus.offset < widget.focus.length)
					widget.focus.container.caret(++widget.focus.offset);
			},
			//#endregion
			//#region _movePrevCharacter
			_movePrevCharacter:					function()
			{
				let widget	= <Widget>this;

				if(!widget.isCollapsed)
					document.getSelection().collapseToStart();
				else
				if(widget.focus.offset > 0)
					widget.focus.container.caret(--widget.focus.offset);
			},
			//#endregion
			//#region _moveNextWord
			_moveNextWord:						function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset < widget.focus.length)
				{
					if(widget.focus.offset < widget.focus.length)																															++widget.focus.offset;
					while(widget.focus.offset < widget.focus.length && (widget.focus.text[widget.focus.offset] === ' ' || widget.focus.text[widget.focus.offset] === String.nbsp))	++widget.focus.offset;
					while(widget.focus.offset < widget.focus.length && (widget.focus.text[widget.focus.offset] !== ' ' && widget.focus.text[widget.focus.offset] !== String.nbsp))	++widget.focus.offset;
					while(widget.focus.offset < widget.focus.length && (widget.focus.text[widget.focus.offset] === ' ' || widget.focus.text[widget.focus.offset] === String.nbsp))	++widget.focus.offset;
					widget.focus.container.caret(widget.focus.offset);
				}
			},
			//#endregion
			//#region _movePrevWord
			_movePrevWord:						function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset > 0)
				{
					if(widget.focus.offset >= 0)																															--widget.focus.offset;
					while(widget.focus.offset >= 0 && (widget.focus.text[widget.focus.offset] === ' ' || widget.focus.text[widget.focus.offset] === String.nbsp))		--widget.focus.offset;
					while(widget.focus.offset >= 0 && (widget.focus.text[widget.focus.offset] !== ' ' && widget.focus.text[widget.focus.offset] !== String.nbsp))		--widget.focus.offset;
					widget.focus.container.caret(widget.focus.offset+1);
				}
			},
			//#endregion
			//#region _moveEndOfLine
			_moveEndOfLine:						function()
			{
				let widget	= <Widget>this;

				widget._moveEnd();
			},
			//#endregion
			//#region _moveBeginOfLine
			_moveBeginOfLine:					function()
			{
				let widget	= <Widget>this;

				widget._moveBegin();
			},
			//#endregion
			//#region _moveEnd
			_moveEnd:							function()
			{
				let widget	= <Widget>this;

				widget.focus.container.caret(widget.focus.length);
			},
			//#endregion
			//#region _moveBegin
			_moveBegin:							function()
			{
				let widget	= <Widget>this;

				widget.focus.container.caret(0);
			},
			//#endregion
			//#region _selectNextCharacter
			_selectNextCharacter:				function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset < widget.focus.length)
					widget.selection.extend(widget.focus.node, ++widget.focus.offset);
			},
			//#endregion
			//#region _selectPrevCharacter
			_selectPrevCharacter:				function()
			{
				let widget	= <Widget>this;

				if(widget.focus.offset > 0)
					widget.selection.extend(widget.focus.node, --widget.focus.offset);
			},
			//#endregion
			//#region _selectNextWord
			_selectNextWord:					function()
			{
				let widget	= <Widget>this;

				if(widget.focus.container.length && widget.focus.offset < widget.focus.length)
				{
					if(widget.focus.offset < widget.focus.length)																															++widget.focus.offset;
					while(widget.focus.offset < widget.focus.length && (widget.focus.text[widget.focus.offset] === ' ' || widget.focus.text[widget.focus.offset] === String.nbsp))	++widget.focus.offset;
					while(widget.focus.offset < widget.focus.length && (widget.focus.text[widget.focus.offset] !== ' ' && widget.focus.text[widget.focus.offset] !== String.nbsp))	++widget.focus.offset;
					while(widget.focus.offset < widget.focus.length && (widget.focus.text[widget.focus.offset] === ' ' || widget.focus.text[widget.focus.offset] === String.nbsp))	++widget.focus.offset;
					widget.selection.extend(widget.focus.node, widget.focus.offset);
				}
			},
			//#endregion
			//#region _selectPrevWord
			_selectPrevWord:					function()
			{
				let widget	= <Widget>this;

				if(widget.focus.container.length && widget.focus.offset > 0)
				{
					if(widget.focus.offset >= 0)																														--widget.focus.offset;
					while(widget.focus.offset >= 0 && (widget.focus.text[widget.focus.offset] === ' ' || widget.focus.text[widget.focus.offset] === String.nbsp))	--widget.focus.offset;
					while(widget.focus.offset >= 0 && (widget.focus.text[widget.focus.offset] !== ' ' && widget.focus.text[widget.focus.offset] !== String.nbsp))	--widget.focus.offset;
					widget.selection.extend(widget.focus.node, widget.focus.offset+1);
				}
			},
			//#endregion
			//#region _selectEndOfLine
			_selectEndOfLine:					function()
			{
				let widget	= <Widget>this;

				widget._selectEnd();
			},
			//#endregion
			//#region _selectBeginOfLine
			_selectBeginOfLine:					function()
			{
				let widget	= <Widget>this;

				widget._selectBegin();
			},
			//#endregion
			//#region _selectEnd
			_selectEnd:							function()
			{
				let widget	= <Widget>this;

				if(widget.focus.container.length)
					widget.selection.extend(widget.focus.node, widget.focus.length);
			},
			//#endregion
			//#region _selectBegin
			_selectBegin:						function()
			{
				let widget	= <Widget>this;

				if(widget.focus.container.length)
					widget.selection.extend(widget.focus.node, 0);
			},
			//#endregion
			//#region _selectAll
			_selectAll:							function()
			{
				let widget	= <Widget>this;

				widget.selection.collapse(widget.focus.node, 0);
				widget.selection.extend(widget.focus.node,  widget.focus.length);
			},
			//#endregion
			//#region _deleteNextCharacter
			_deleteNextCharacter:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.enableEdits)
				{
					if(widget.isCollapsed)
					{
						if(widget.focus.offset < widget.focus.length)
						{
							widget.do
							(	function()
								{
									widget.focus.container
									.text( UI.normalizeText( widget.focus.text.slice(0, widget.focus.offset) + widget.focus.text.slice(widget.focus.offset + 1, widget.focus.length) ) )
									.trigger('edit')
									.caret(widget.focus.offset);

									element.closest('.pane').pane('option', 'dirty', true);
								}
							)
						}
						else
							widget._deleteAtEnd();
					}
					else
					{
						widget._deleteSelection();
					}
				}
			},
			//#endregion
			//#region _deletePrevCharacter
			_deletePrevCharacter:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.enableEdits)
				{
					if(widget.isCollapsed)
					{
						if(widget.focus.offset > 0)
						{
							widget.do
							(	function()
								{
									widget.focus.container
									.text( UI.normalizeText(widget.focus.text.slice(0, widget.focus.offset - 1) + widget.focus.text.slice(widget.focus.offset, widget.focus.length) ) )
									.trigger('edit');
									widget.focus.container
									.caret(widget.focus.offset-1);

									element.closest('.pane').pane('option', 'dirty', true);
								}
							);
						}
						else
							widget._deleteAtBeginning();
					}
					else
						widget._deleteSelection();
				}
			},
			//#endregion
			//#region _deleteNextWord
			_deleteNextWord:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.enableEdits)
				{
					if(widget.isCollapsed)
					{
						if(widget.focus.offset < widget.focus.length)
						{
							widget.do
							(	function()
								{
									let wOffset	= widget._scanNextWord();

									widget.focus.container
									.text( widget.focus.text = UI.normalizeText(widget.focus.text.slice(0, widget.focus.offset) + widget.focus.text.slice(wOffset, widget.focus.length)))
									.trigger('edit')
									.caret(widget.focus.offset);

									element.closest('.pane').pane('option', 'dirty', true);
								}
							);
						}
						else
							widget._deleteAtEnd();
					}
					else
						widget._deleteSelection();
				}
			},
			//#endregion
			//#region _deletePrevWord
			_deletePrevWord:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.enableEdits)
				{
					if(widget.isCollapsed)
					{
						if(widget.focus.offset > 0)
						{
							widget.do
							(	function()
								{
									let wOffset	= widget._scanPrevWord();

									widget.focus.container
									.text(UI.normalizeText(widget.focus.text.slice(0, wOffset) + widget.focus.text.slice(widget.focus.offset, widget.focus.length)))
									.trigger('edit')
									.caret(wOffset);

									element.closest('.pane').pane('option', 'dirty', true);
								}
							);
						}
						else
							widget._deleteAtBeginning();
					}
					else
						widget._deleteSelection();
				}
			},
			//#endregion
			//#region _deleteSelection
			_deleteSelection:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.enableEdits)
				{
					widget.do
					(	function()
						{
							if(widget.focus.offset < widget.anchor.offset)
								widget.focus.offset	= [ widget.anchor.offset, widget.anchor.offset = widget.focus.offset ][0];

							widget.anchor.container
							.text(UI.normalizeText(widget.anchor.container.text().slice(0, widget.anchor.offset) + widget.focus.container.text().slice(widget.focus.offset, widget.focus.length)))
							.trigger('edit')
							.caret(widget.anchor.offset);

							element.closest('.pane').pane('option', 'dirty', true);

							widget._getSelection();

						}
					);
				}
			},
			//#endregion
			//#region _deleteAtBeginning
			_deleteAtBeginning:					$.noop,
			//#endregion
			//#region _deleteAtEnd
			_deleteAtEnd:						$.noop,
			//#endregion
			//#region _functionKey
			_functionKey:						$.noop,
			//#endregion
			//#region _keypress
			_keypress:							function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let text	= widget.focus.container.text();
				let char	= String.fromCharCode(event.which);

				event.preventDefault();

				widget.focus.container
				.text( UI.normalizeText(text.slice(0, widget.focus.offset) + char + text.slice(widget.focus.offset, widget.focus.length)))
				.trigger('edit');

				element.closest('.pane').pane('option', 'dirty', true);
				widget.focus.container.caret(widget.focus.offset+1);
			},
			//#endregion
			//#region _tabForward
			_tabForward:						function(event)
			{
				return true;
			},
			//#endregion
			//#region _tabBackward
			_tabBackward:						function(event)
			{
				return true;
			},
			//#endregion
			//#region _enter
			_enter:								function(event)
			 {
				event.preventDefault();

				return false;
			},
			//#endregion
			//#region _enterShift
			_enterShift:						function(event)
			{
				let widget	= <Widget>this;

				return widget._enter(event);
			},
			//#endregion
			//#region _arrowUp
			_arrowUp:							function(event)
			{
				event.preventDefault();
			},
			//#endregion
			//#region _arrowDown
			_arrowDown:							function(event)
			{
				event.preventDefault();
			},
			//#endregion
			//#region _openBracket
			_openBracket:						$.noop,
			//#endregion
			//#region _closeBracket
			_closeBracket:						$.noop,
			//#endregion
			//#region _openBrace
			_openBrace:							$.noop,
			//#endregion
			//#region _closeBrace
			_closeBrace:						$.noop,
			//#endregion
			//#region _escape
			_escape:							$.noop,
			//#endregion
			//#region _setDirty
			_setDirty:							function(isDirty)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.data('dirty', isDirty);
			},
			//#endregion
			//#region _beforeUpdate
			_beforeUpdate:						function()
			{
				return true;
			},
			//#endregion
			//#region _processText
			_processText:						function(text)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				if(_.isNil(text))				text	= String.empty;
				if(!_.isString(text))			text	= text.toString();
				if(options.normalize)			text	= UI.denormalizeText(text);
				if(options.trim)				text	= text.trim();
				if(options.compressWhitespace)	text	= text.compressWhitespace();
				if(options.upperCase)			text	= text.toUpperCase();
				if(options.lowerCase)			text	= text.toLowerCase();

				return text;
			},
			//#endregion
			//#region _getText
			_getText:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return widget._processText(element.text());
			},
			//#endregion
			//#region _setText
			_setText:							function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(_.isNil(text))				text = String.empty;
				if(!_.isString(text))			text = text.toString();
				if(options.trim)				text = text.trim();
				if(options.compressWhitespace)	text = text.compressWhitespace();
				if(options.upperCase)			text = text.toUpperCase();
				if(options.lowerCase)			text = text.toLowerCase();
				if(options.normalize)			text = UI.normalizeText(text);

				return element.text(text);
			},
			//#endregion
			//#region override(undoable) validate
			validate:							function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let label	= element.attr('label') || element.attr('title');
				let text	= widget._getText();

				if(!errorMessage)
				{
					if(element.attr('required') === 'required')
					{
						if(text.isWhitespace())
							errorMessage = `${label} is required.`;
					}
				}

				if(!errorMessage)
				{
					if(!Object.isNullUndefinedOrWhitespace(text) && element.attr('pattern'))
					{
						let pattern	= new RegExp(`^${element.attr('pattern')}$`);

						if(!pattern.test(text))
						{
							errorMessage	= `${label} ${options.patternMessage || 'must be in the correct format'}`;
						}
					}
				}



				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(value)
			{
				let widget	= <Widget>this;

				widget._setDirty(false);

				return $.Deferred<void>(function(defer)
				{
					widget._setText(value);
					widget._checkIsEditable(false, true);
					widget.validate();
					widget.previousValue	= value;

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return widget._getText();
			},
			//#endregion
			//#region isDirty
			isDirty:	function(): boolean
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return _.defaultTo(element.data('dirty'), false);
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	editor(options?: Widget.Editor.Options, element?: JQuery): Widget.Editor.Widget;
}

interface JQuery
{
	editor(...args: any[]):														any;
	//editor(options: EditorOptions):											JQuery;
	//editor(command: 'option',		option: 'editable'):						boolean;
	//editor(command: 'option',		option: 'required'):						boolean;
	//editor(command: 'option',		option: 'pattern'):							string;
	//editor(command: 'option',		option: 'title'):							string;
	//editor(command: 'option',		option: 'label'):							string;
	//editor(command: 'option',		option: EditorOptions):						JQuery;
	//editor(command: 'option',		option: 'editable',		value: boolean):	JQuery;
	//editor(command: 'option',		option: 'required',		value: boolean):	JQuery;
	//editor(command: 'option',		option: 'pattern',		value: string):		JQuery;
	//editor(command: 'option',		option: 'title',		value: string):		JQuery;
	//editor(command: 'option',		option: 'label',		value: string):		JQuery;
	//editor(command: 'validate'):												JQuery;
	//editor(command: 'value'):													string;
	//editor(command: 'value',		value: string):								JQuery;

}
