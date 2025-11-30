namespace Do
{
	const	logging	= false;
	const	style	=
	{
		blue:		'background-color: blue;   color: white;',
		green:		'background-color: green;  color: white;',
		yellow:		'background-color: yellow; color: black;',
		purple:		'background-color: purple; color: white;',
		orange:		'background-color: orange; color: white; font-size: 8px;',
		red:		'background-color: red;    color: white; font-size: 24px;',
	};

	export function log(message, color, content?)
	{
		if(logging)
		{
			if(content !== undefined)
				console.log(`%c${message}`, style[color], content);
			else
				console.log(`%c${message}`, style[color]);
		}
	}

	export function beginGroup(message, color, content?)
	{
		if(logging)
		{
			if(content !== undefined)
				console.groupCollapsed(`%c${message}`, style[color], content);
			else
				console.groupCollapsed(`%c${message}`, style[color]);
		}
	}

	export function endGroup()
	{
		console.groupEnd();
	}

	export function dump(header: string, state: Do.State, color: string = 'blue'): Do.State
	{
		if(logging)
		{
			console.groupCollapsed(`%c${header}`, style[color]);
			if(_.isNil(state))
				console.log(state);
			else
			{
				console.log('op:', state.operation);
				console.log('id:', state.identifier);
				console.log('val', state.value);
				console.log('sel', state.select);
			}
			console.groupEnd();
		}

		return state;
	}

	export interface Selection
	{
		anchorPath?:				string;
		anchorOffset?:				number;
		focusPath?:					string;
		focusOffset?:				number;
		isCollapsed?:				boolean;

		start?:						number;
		end?:						number;
		direction?:					string;
		viewPos?:					number;
		viewZoom?:					number;
	}

	export interface State
	{
		identifier:				string;
		value:					any;
		select:					Do.Selection;
		operation:				string;
		dirty:					boolean;
	}

	//#region class Transaction
	/**
	 * Established when using BeginGroup/EndGroup to capture the states.
	 * The Undo widget is expected to manage it by going through its entire stack in one operation.
	 * It uses the presence of the field named "CaptureID" to know it is this class.
	 */
	export class Transaction
	{
		constructor(parent?: Transaction)
		{
			this.stack		= [];
			this.parent		= _.defaultTo(parent,	null);
		}

		public		get isSubTransaction()
		{
			return !_.isNil(this.parent);
		}

		private		stack:		Array<Do.State>;
		private		parent:		Transaction;

		public		begin():					Transaction
		{
			return new Transaction(this);
		}

		public		commit():					Transaction
		{
			if(this.parent)
			{
				_.each(this.stack, (s) => this.parent.stack.push(s));
				return this.parent;
			}
			else
				return null;
		}

		public		rollback():					Transaction
		{
			return this.parent;
		}

		/**
		 * Adds a new entry to the stack.
		 * @param state
		 */
		public		push(state: Do.State):		number
		{
			if(_.isNil(state))
				return this.stack.length;
			else
			if(_.isEqual(_.last(this.stack), state))
			{
				log('Duplicate', 'orange');
				return this.stack.length;
			}
			else
				return this.stack.push(state);
		}
		/**
		 * Remove an entry on the stack.
		 */
		public		pop():										Do.State
		{
			return this.stack.pop();
		}

		public		swapLatest()
		{
			let last	= this.stack.pop();
			let prev	= this.stack.pop();

			this.stack.push(last);
			this.stack.push(prev);
		}

		public		clear()
		{
			this.stack	= [];
		}

		/**
		 * Performs a full undo
		 * @returns true if the dirty flag needs to be set.
		 */
		public		undo():										void
		{
			let result		= false;
			let newStack	= new Array<Do.State>();

			_.each
			(	_.reverse(this.stack),
				function(undoState)
				{
					dump('undo', undoState);
					newStack.push(dump('===>', Do.Transaction.execute(undoState, true), 'green'));
				}
			);

			this.stack		= newStack;
		}
		/**
		 * Performs a full redo
		 * @returns true if the dirty flag needs to be set.
		 */
		public		redo():										void
		{
			let result		= false;
			let newStack	= new Array<Do.State>();

			_.each
			(	_.reverse(this.stack),
				function(undoState)
				{
					dump('redo', undoState);
					newStack.push(dump('===>', Do.Transaction.execute(undoState, false), 'green'));
				}
			);

			this.stack		= newStack;
		}

		/**
		 * Core operation to execute undo or redo.
		 * @param state
		 * @param doUndo
		 */
		public static execute(state: Do.State, doUndo: boolean): Do.State
		{
			let stateElement:	JQuery;

			if(_.isNil(state) || (stateElement = $(state.identifier)).length === 0)
				return null;
			else
			{
				stateElement.trigger('cancel').undoable('validate');

				let newState		= stateElement.undoable(doUndo ? 'undo' : 'redo', state);

				stateElement.closest('.pane').pane('option', 'dirty', state.dirty);
				return newState;
			}
		}
	}
	//#endregion

}