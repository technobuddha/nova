namespace Widget.Inserter
{
	export interface Options extends Widget.Undoable.Options
	{
		module?:																								() => Modules.Module;
		id?:																									string;
		language?:																								string;
	}

	export interface Widget extends Widget.Undoable.Widget
	{
		options:																								Options;

		_onMouseover(event: JQueryEventObject):																	void;
		_onMouseout(event: JQueryEventObject):																	void;
		_onClick(event: JQueryEventObject):																		void;
		_onFocus(event: JQueryEventObject):																		void;
		_onBlur(event: JQueryEventObject):																		void;
		_onKeydown(event: JQueryEventObject):																	void;
		_createInserter(options: Widget.Inserter.Options):														JQuery;

		insertBefore(component: ModuleComponents.ModuleComponent | Array<ModuleComponents.ModuleComponent>):	void;
		removeBefore():																							void;
		removeAfter():																							void;
	}

	$.widget
	(	'eliza.inserter',
		$.eliza.undoable,
		<Widget>
		{
			//#region _create
			_create:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();

				element
				.prop('id', 'I' + widget.pageState.addPrefix(_.defaultTo(options.id, $.uniqueId())))
				.addClass('inserter')
				.attr('tabindex', '0')
				.append('<div class="content">')
				.on('mouseover',	(event) => widget._onMouseover(event))
				.on('mouseout',		(event) => widget._onMouseout(event))
				.on('click',		(event) => widget._onClick(event))
				.on('focus',		(event) => widget._onFocus(event))
				.on('blur',			(event) => widget._onBlur(event))
				.on('keydown',		(event) => widget._onKeydown(event))
				;
			},
			//#endregion
			//#region override(undoable) _getStateSelect
			_getStateSelect:							$.noop,
			//#endregion
			//#region _onMouseover
			_onMouseover:						function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isEditable && !element.hasClass('open'))
					element.addClass('hover');
			},
			//#endregion
			//#region _onMouseout
			_onMouseout:						function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('hover');
			},
			//#endregion
			//#region _onClick
			_onClick:									$.noop,
			//#endregion
			//#region _onFocus
			_onFocus:									$.noop,
			//#endregion
			//#region _onBlur
			_onBlur:									$.noop,
			//#endregion
			//#region _onKeydown
			_onKeydown:									$.noop,
			//#endregion
			//#region _createInserter0
			_createInserter:							$.noop,
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	inserter(options?: Widget.Inserter.Options, element?: JQuery): Widget.Inserter.Widget;
}

interface JQuery
{
	inserter(...args: any[]):		any;
}
