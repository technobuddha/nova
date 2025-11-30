namespace Widget.FunctionInserter
{
	export interface Options extends Widget.Inserter.Options
	{
	}

	export interface Widget extends Widget.Inserter.Widget
	{
		options:									Options;
		defaultElement:								string;
		value:										Functions.Function;

		_createInserter(options: Options):			JQuery;
		_insert():									void;
	}

	$.widget
	(	'eliza.functionInserter',
		$.eliza.inserter,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
			},
			//#endregion
			//#region _create
			defaultElement:							'<div>',
			_create:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.value	= null;

				element
				.addClass('functionInserter')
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
			//#region override(inserter) _setUndoStateValue
			_setUndoStateValue:					function(value, operation)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				switch(operation)
				{
					case 'insertBefore':
					{
						element.prev().remove();
						element.prev().remove();
						break;
					}

					case 'removeBefore':
					{
						let	incoming	= null as Definitions.DataType;
						let prev		= element.prev();

						while(prev.length > 0 && !prev.hasClass('functionNode'))
							prev = prev.prev();

						if(prev.length > 0)
							incoming = prev.functionNode('option', 'output');

						element.before
						(	widget._createInserter({ pageState: widget.pageState.proxy }),
							$('<div>').functionComponent({ incoming: incoming, pageState: widget.pageState.proxy }).val(value)
						);
						break;
					}
				}
			},
			//#endregion
			//#region override(inserter) _setRedoStateValue
			_setRedoStateValue:					function(value, operation)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				switch(operation)
				{
					case 'insertBefore':
					{
						widget._insert();
						break;
					}

					case 'removeBefore':
					{
						element.prev().remove();
						element.prev().remove();
						break;
					}
				}
			},
			//#endregion
			//#region override(inserter) _onFocus
			_onFocus:							function(event)
			{
				
			},
			//#endregion
			//#region override(inserter) _onClick
			_onClick:							function(event)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let pageState	= widget.pageState;

				if(widget.isEditable)
				{
					widget.do
					(	'insertBefore',
						function()
						{
							widget._insert();
						}
					)
				}
			},
			//#endregion
			//#region override(inserter) _createInserter
			_createInserter:							function(options)
			{
				return $.eliza.functionInserter(options).element;
			},
			//#endregion
			//#region _insert
			_insert:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let pageState	= widget.pageState;
				let incoming	= null as Definitions.DataType;
				let prev		= element.prev();

				while(prev.length && !prev.hasClass('functionNode'))
					prev = prev.prev();

				if(prev.length)
					incoming	= prev.functionNode('option', 'output');

				let func		= _.first(_.keys(Functions.availableOperations(incoming, pageState.application)));
				if(_.isNil(func))
					Bubble.show( { my: 'left bottom', at: 'center+12 top', of: element, contents: `No functions have an input of ${Definitions.dataTypeLegend[incoming]}`, duration: 4000 } );
				else
				{
					let md		= Functions.operations[func];
					let action	= md.procedures === null ? null : _.first(_.filter(_.keys(md.procedures), (actionName) => md.procedures[actionName].input ===incoming));
					let fn		= new Functions.Function({ Operation: func, Procedure: action });

					element.before
					(	widget._createInserter({ pageState: pageState.proxy }),
						$('<div>').functionComponent({ incoming: incoming, pageState: pageState.proxy }).val(fn)
					)
					.trigger('update')
				}
			},
			//#endregion
			//#region override(inserrter) removeBefore
			removeBefore:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let before	= element.prev();

				if(before.length && before.hasClass('functionComponent'))
				{
					widget.value	= before.functionComponent('getValue') as Functions.Function;
					widget.do
					(	'removeBefore',
						function()
						{
							element.prev().remove();
							element.prev().remove();

							element.trigger('update');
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
	functionInserter(options?: Widget.FunctionInserter.Options, element?: JQuery): Widget.FunctionInserter.Widget;
}

interface JQuery
{
	functionInserter(...args: any[]):		any;
}