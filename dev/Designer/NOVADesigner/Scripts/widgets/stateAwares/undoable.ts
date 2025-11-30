namespace Widget.Undoable
{
	export interface Options extends Widget.StateAware.Options
	{
		redirectDo?:																Widget;
		validator?:																	(widget: Widget.StateAware.Widget, errorMessage: string) => string;
	}

	export enum Automatic
	{
		before,
		after,
		never
	}

	export interface Widget extends Widget.StateAware.Widget
	{
		options:				Options;

		_getState(operation: string):																		Do.State;
		_getStateIdentifier():																				string;
		_getStateValue(operation?: string):																	any;
		_getStateSelect(operation?: string):																Do.Selection;
		_setState(state: Do.State, undo?: boolean):															void;
		_setUndoState(state: Do.State):																		void;
		_setRedoState(state: Do.State):																		void;
		_setStateValue(value?: any, operation?: string, undo?: boolean):									void;
		_setUndoStateValue(value?: any, operation?: string):												void;
		_setRedoStateValue(value?: any, operation?: string):												void;
		_setStateSelect(select?: Do.Selection, operation?: string):											void;
		_noRedirectDo(callback: Function):																	void;

		do:
		{
			(automatic: Automatic, operation: string, execute: (() => void) | (() => JQueryPromise<void>)):	void;
			(automatic: Automatic, execute: (() => void) | (() => JQueryPromise<void>)):					void;
			(operation: string, execute: (() => void) | (() => JQueryPromise<void>)):						void;
			(execute: (() => void) | (() => JQueryPromise<void>)):											void;
			():																								void;
		}
		dont(execute: () => void):																			void;
		redirectedDo(target: Widget, operation: string, execute: () => void):								void;
		undo(state?: Do.State):																				Do.State;
		redo(state?: Do.State):																				Do.State;
		validate(errorMessage?: string):																	void;
		setValue(value: any):																				JQueryPromise<void>;
		getValue():																							any;
		val():																								any;
	}

	//#region undoable
	$.widget
	(	'eliza.undoable',
		$.eliza.stateAware,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				readonly:	false
			},
			_setOption:									function(key, value)
			{
				let widget = <Widget>this;

				widget._super(key, value);

				if(key === 'readonly')
					widget._checkIsEditable();
			},
			//#endregion
			//#region _create
			_create:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('undoable')
				;
			},
			//#endregion
			//#region _getState
			_getState:									function(operation)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	{
					identifier:		widget._getStateIdentifier(),
					value:			widget._getStateValue(operation),
					select:			widget._getStateSelect(operation),
					operation:		operation,
					dirty:			element.closest('.pane').pane('option', 'dirty'),
				};
			},
			//#endregion
			//#region _getStateIdentifier
			_getStateIdentifier:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.getPath();
			},
			//#endregion
			//#region _getStateValue
			_getStateValue:								function(operation)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return widget.getValue();
			},
			//#endregion
			//#region _getStateSelect
			_getStateSelect:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let selection	= document.getSelection();

				if(selection && selection.focusNode)
				{
					let focusNode	= selection.focusNode;
					let anchorNode	= selection.anchorNode;

					if(focusNode.nodeType === Node.TEXT_NODE)
						focusNode	= focusNode.parentNode;
					if(anchorNode.nodeType === Node.TEXT_NODE)
						anchorNode	= anchorNode.parentNode;

					if(element.has($(focusNode)).length && element.has($(anchorNode)).length)
					{
						let select				= {} as Do.Selection;

						select.isCollapsed		= selection.isCollapsed;
						select.focusPath		= $(focusNode).getPath(element);
						select.focusOffset		= selection.focusOffset;
						select.anchorPath		= $(anchorNode).getPath(element);
						select.anchorOffset		= selection.anchorOffset;
						return select;
					}
				}

				return null;
			},
			//#endregion
			//#region _setState
			_setState:									function(state, undo)
			{
				let widget	= <Widget>this;

				if(undo)
					widget._setUndoStateValue(state.value, state.operation);
				else
					widget._setRedoStateValue(state.value, state.operation);
				widget._setStateSelect(state.select, state.operation);
			},
			//#endregion
			//#region _setUndoState
			_setUndoState:				function(state)
			{
				let widget	= <Widget>this;

				widget._setState(state, true);
			},
			//#endregion
			//#region _setRedoState
			_setRedoState:				function(state)
			{
				let widget	= <Widget>this;

				widget._setState(state, false);
			},
			//#endregion
			//#region _setStateValue
			_setStateValue:								function(value, operation, undo)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.setValue(value)
				.always(()=> widget.validate());
			},
			//#endregion
			//#region _setUndoStateValue
			_setUndoStateValue:			function(value, operation)
			{
				let widget	= <Widget>this;

				widget._setStateValue(value, operation, true);
			},
			//#endregion
			//#region _setRedoStateValue
			_setRedoStateValue:			function(value, operation)
			{
				let widget	= <Widget>this;

				widget._setStateValue(value, operation, false);
			},
			//#endregion
			//#region override(undoable) _setStateSelect
			_setStateSelect:							function(select)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(select)
				{
					let selection	= document.getSelection();
					let range		= document.createRange();
					let anchor		= $(`#${element.uniqueId().prop('id')}>${select.anchorPath}`);
					let focus		= $(`#${element.uniqueId().prop('id')}>${select.focusPath}`);

					$('.caret').removeClass('caret').trigger('caretout');

					try
					{
						if(select.anchorOffset > anchor.text().length)	select.anchorOffset = anchor.text().length;
						if(select.focusOffset  > focus.text().length)	select.focusOffset	= focus.text().length;
						range.setStart(anchor.get(0).firstChild, select.anchorOffset);
						selection.removeAllRanges();
						selection.addRange(range);
						selection.extend(focus.get(0).firstChild, select.focusOffset);
					}
					catch(e)
					{
						console.error(e);
					}
					finally
					{
						focus.addClass('caret').trigger('caretin');
					}
				}
				else
				{
					document.getSelection().removeAllRanges();
					$(document.activeElement).blur();
				}
			},
			//#endregion
			//#region _noRedirectDo
			/**
			 * Within a multistep do, option.redirectDo should only be called last.
			 * Wrap this on any step except the last that calls do itself.
			 * @callback - The function to call. Parameterless function.
			 * @returns {} 
			 */
			_noRedirectDo:		function(callback: Function)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let saved = options.redirectDo;
				options.redirectDo = null;	// intentionally doesn't use _setOption('redirectDo')
				try
				{
					callback();
				}
				finally
				{
					options.redirectDo = saved;
				}
			},
			//#endregion
			//#region validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.validator)
					errorMessage	= options.validator(widget, errorMessage);

				if(errorMessage)
					Errors.set(element, errorMessage);
				else
					Errors.clear(element);
			},
			//#endregion
			//#region do
			do:											function(arg1, arg2, arg3)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let undo	= element.closest('.undo');
				let push	= true;

				let automatic:	Automatic;
				let operation:	string;
				let execute:	() => void;

				if(_.isNumber(arg1))
				{
					automatic	= arg1;
					operation	= _.isFunction(arg2) ? 'do' : arg1;
					execute		= _.isFunction(arg2) ? arg2 : arg3;
				}
				else
				{
					automatic	= Automatic.before;
					operation	= _.isFunction(arg1) ? 'do' : arg1;
					execute		= _.isFunction(arg1) ? arg1 : arg2;
				}

				if(_.isNil(options.redirectDo))
				{
					let tx	= undo.undo('beginTransaction');
					if(automatic === Automatic.before)
						undo.undo('pushState', widget._getState(operation));

					$.when(_.isNil(execute) ? null : execute())
					.always
					(	function()
						{
							if(automatic == Automatic.after)
								undo.undo('pushState', widget._getState(operation));
							undo.undo('commitTransaction');
						}
					);
				}
				else
				{
					options.redirectDo.redirectedDo(widget, operation, execute);
				}
			},
			//#endregion
			//#region dont
			dont:										function(execute)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let undo	= element.closest('.undo');
				let tx		= undo.undo('ignoreTransaction');

				try
				{
					execute();
				}
				finally
				{
					undo.undo('rollbackTransaction');
				}
			},
			//#endregion
			//#region redirectedDo
			redirectedDo:								function(target, operation, execute)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.do(operation, execute);
			},
			//#endregion
			//#region undo
			undo:										function(state)
			{
				let widget	= <Widget>this;
				let current	= widget._getState(state.operation);

				widget._setUndoState(state);
				return current;
			},
			//#endregion
			//#region redo
			redo:										function(state)
			{
				let widget	= <Widget>this;
				let current	= widget._getState(state.operation);

				widget._setRedoState(state);
				return current;
			},
			//#endregion
			//#region setValue
			setValue:									function(value)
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
			getValue:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.text();
			},
			//#endregion
			//#region val
			val:										function()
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

	//#endregion undoable

	//#region Global Keyboard Handler
	$(document.body)
	.on
	(	'keydown',
		function(event)
		{
			if(event.which === Keycode.z				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
			{
				event.stopImmediatePropagation();
				event.preventDefault();
				$('.undoFocus').undo('actionUndo');
			}
			else
			if(event.which === Keycode.y				&& event.ctrlKey && !(event.altKey || event.shiftKey || event.metaKey))
			{
				event.stopImmediatePropagation();
				event.preventDefault();
				$('.undoFocus').undo('actionRedo');
			}
		}
	);
	//#endregion
}

interface JQueryElizaNamespace
{
	undoable(options?: Widget.Tags.Options, element?: JQuery): Widget.Undoable.Widget;
}

interface JQuery
{
	undoable(...args: any[]):		any;
}
