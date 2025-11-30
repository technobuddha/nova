namespace Widget.Undo
{
	export interface Options	extends Widget.StateAware.Options
	{
	}

	export interface Widget		extends Widget.StateAware.Widget
	{
		options:																	Options;

		undoStack:																	Array<Do.Transaction>;
		redoStack:																	Array<Do.Transaction>;
		disabled:																	boolean;	// when true, outside callers cannot modify the stacks. Usually set to true during actionUndo and actionRedo
		activeTransaction:															Do.Transaction;
		capturing:																	boolean;

		_executeStateChange(state: any, doUndo: boolean, resultStack: Array<any>):	any;

		beginTransaction():															Do.Transaction;
		commitTransaction():														void;
		ignoreTransaction():														Do.Transaction;
		rollbackTransaction():														void;
		reviseTransaction():														Do.Transaction;

		actionUndo():																void;
		actionRedo():																void;
		pushState(state: Do.State):													void;
		popState():																	void;
		swapLatest():																void;
		abandonUndo():																void;
	}

	$.widget
	(	'eliza.undo',
		$.eliza.stateAware,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.undoStack			= [];
				widget.redoStack			= [];
				widget.disabled				= false;
				widget.activeTransaction	= null;
				widget.capturing			= false;

				if(widget.pageState)
				{
					widget.pageState.on('PAGE:readonly', () => widget.abandonUndo());
				}

				element
				.uniqueId()
				.addClass('undo')
				;
			},
			//#endregion
			//#region beginTransaction
			beginTransaction:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				$('.undoFocus').removeClass('undoFocus');
				element.addClass('undoFocus');

				if(_.isNil(widget.activeTransaction))
				{
					Do.beginGroup('Begin Transaction', 'purple');
					widget.activeTransaction	= new Do.Transaction();

					return widget.activeTransaction;
				}
				else
				{
					Do.beginGroup('Begin Transaction', 'orange');
					widget.activeTransaction	= widget.activeTransaction.begin();
					return widget.activeTransaction;
				}
			},
			//#endregion
			//#region commitTransaction
			commitTransaction:			function()
			{
				let widget	= <Widget>this;

				if(_.isNil(widget.activeTransaction))
				{
					Do.log('Commit Non-Transaction', 'red');
				}
				else
				if(widget.activeTransaction.isSubTransaction)
				{
					widget.activeTransaction	= widget.activeTransaction.commit();
					Do.log('Commit', 'orange');
					Do.endGroup();
				}
				else
				{
					Do.log('Commit', 'purple');
					Do.endGroup();
					widget.redoStack			= [];
					widget.undoStack.push(widget.activeTransaction);

					widget.activeTransaction	= null;
				}
			},
			//#endregion
			//#region ignoreTransaction
			ignoreTransaction:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				$('.undoFocus').removeClass('undoFocus');
				element.addClass('undoFocus');

				if(_.isNil(widget.activeTransaction))
				{
					Do.beginGroup('Ignore', 'purple');
					widget.activeTransaction	= new Do.Transaction();
					widget.undoStack.push(widget.activeTransaction);

					return widget.activeTransaction;
				}
				else
				{
					widget.activeTransaction	= widget.activeTransaction.begin();
					Do.beginGroup('Ignore', 'orange');
					return widget.activeTransaction;
				}
			},
			//#endregion
			//#region rollbackTransaction
			rollbackTransaction:			function()
			{
				let widget	= <Widget>this;

				if(_.isNil(widget.activeTransaction))
				{
					Do.log('Rollback Non-Transaction', 'red');
				}
				else
				if(widget.activeTransaction.isSubTransaction)
				{
					widget.activeTransaction	= widget.activeTransaction.rollback();
					Do.log('Rollback', 'orange');
					Do.endGroup();
				}
				else
				{
					Do.log('Rollback', 'purple');
					Do.endGroup();
					widget.undoStack.pop();
					widget.activeTransaction = null;
				}

			},
			//#endregion
			//#region reviseTransaction
			reviseTransaction:			function()
			{
				let widget	= <Widget>this;

				if(_.isNil(widget.activeTransaction))
				{
					Do.log('Revise', 'purple');
					widget.activeTransaction	= _.last(widget.undoStack);
					widget.activeTransaction.clear();
					return widget.activeTransaction;
				}
				else
				{
					Do.log('Revies', 'orange');
					return null;
				}
			},
			//#endregion
			//#region pushState
			pushState:					function(state)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				//if(widget.disabled)
				//{
				//	Do.log('pushState while disabled', 'red');
				//}
				//else
				if(_.isNil(widget.activeTransaction))
					throw new Error('pushState called with no active transaction');
				else
				{
					widget.activeTransaction.push(state);

					Do.dump('pushState', state);
				}
			},
			//#endregion
			//#region popState
			popState:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				//if(widget.disabled)
				//{
				//	Do.log('popstate while disabled', 'red');
				//}
				//else
				if(_.isNil(widget.activeTransaction))
					throw new Error('popState called with no active transaction');
				else
				{
					widget.activeTransaction.pop();

					Do.log('popState', 'yellow');
				}

				$('.undoFocus').removeClass('undoFocus');
				element.addClass('undoFocus');
			},
			//#endregion
			//#region swapLatest
			swapLatest:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(_.isNil(widget.activeTransaction))
					throw new Error('swapLatest called with no active transaction');
				else
				{
					widget.activeTransaction.swapLatest();
				}

				$('.undoFocus').removeClass('undoFocus');
				element.addClass('undoFocus');
			},
			//#endregion


			//#region actionUndo
			actionUndo:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.undoStack.length > 0)
				{
					widget.disabled = true;
					try
					{
						let state	= widget.undoStack.pop();

						Do.beginGroup('actionUndo', 'yellow');
						state.undo();
						widget.redoStack.push(state);
						Do.endGroup();
					}
					finally
					{
						widget.disabled = false;
					}
				}

				$('.undoFocus').removeClass('undoFocus');
				element.addClass('undoFocus');
			},
			//#endregion
			//#region actionRedo
			actionRedo:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.redoStack.length > 0)
				{
					widget.disabled = true;
					try
					{
						Do.beginGroup('actionRedo', 'yellow');

						let state	= widget.redoStack.pop();

						state.redo();
						widget.undoStack.push(state);
						Do.endGroup();
					}
					finally
					{
						widget.disabled = false;
					}
				}

				$('.undoFocus').removeClass('undoFocus');
				element.addClass('undoFocus');
			},
			//#endregion

			//#region abandonUndo
			abandonUndo:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.disabled)
				{
					Do.log('abandonUndo while disabled', 'red');
				}
				else
				{
					widget.undoStack	= [];
					widget.redoStack	= [];
				}

				$('.undoFocus').removeClass('undoFocus');
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	undo: JQueryUI.Widget;
}

interface JQuery
{
	undo:
	{
		():													JQuery;
		(options: Widget.Undo.Options):						JQuery;
		(method: 'actionUndo'):								JQuery;
		(method: 'actionRedo'):								JQuery;
		(method: 'pushDoState',		state: any):			JQuery;
		(method: 'popDoState'):								JQuery;
		(method: 'swapLatest'):								JQuery;
		(method: 'startCapturing'):							JQuery;
		(method: 'endCapturing'):							JQuery;

		(...args: any[]):									JQuery
	}
}
