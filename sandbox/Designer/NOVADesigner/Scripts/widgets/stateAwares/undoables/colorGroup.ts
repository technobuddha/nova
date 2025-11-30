namespace Widget.ColorGroup
{
	export interface Options	extends Widget.Undoable.Options
	{
		showAll?:										boolean;
		displayOnly?:									boolean;
	}

	export interface Widget		extends Widget.Undoable.Widget
	{
		options:										Options;
		defaultElement:									string;

		previousValue:									number;

		_onUpdate(event: JQueryEventObject):			void;
	}

	$.widget
	(	'eliza.colorGroup',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				showAll:		false,
				displayOnly:	false,
			},
			//#endreigon
			//#region _create
			defaultElement:				'<fieldset>',
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();
				widget.previousValue	= null;

				element
				.uniqueId()
				.addClass('colorGroup')
				.on('change', (event) => widget._onUpdate(event));
			},
			//#endregion
			//#region override(undoable) _getStateValue
			_getStateValue:					function()
			{
				let widget	= <Widget>this;

				return widget.previousValue;
			},
			//#endregion
			//#region override(undoable) _getStateSelect
			_getStateSelect:				$.noop,
			//#endregion
			//#region override(undoable) _setStateValue
			_setStateValue:					function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('.color:checked').prop('checked', false);
				element.find(`.color[value="${_.isNil(value) ? '-' : value}"]`).prop('checked', true);
				widget.previousValue	= value;
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:						function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.do
				(	function()
					{
						widget.previousValue	= widget.getValue();
						element.trigger('update');
					}
				)
				;
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				let radio	= function(color: number, value: number, disabled: boolean = false)
				{
			return	$('<input type="radio" class="color">')
					.attr('name',		element.prop('id'))
					.attr('value',		_.isNil(color) ? '-'			: color)
					.prop('checked',	!disabled && (_.isNil(color) ? _.isNil(value)	: value === color))
					.prop('disabled',	disabled  || !widget.isEditable)
					;
				}

				return $.Deferred<void>(function(defer)
				{
					if(_.isNil(value) || _.isNumber(value))
					{
						if(options.displayOnly)
						{
							element.empty()
							.append( radio(value, value, true) )
							;
						}
						else
						{
							element.empty()
							.append
							(	options.showAll ? radio(null, value) : null,
								radio( 0, value),
								radio( 1, value),
								radio( 2, value),
								radio( 3, value),
								radio( 4, value),
								radio( 5, value),
								radio( 6, value),
								radio( 7, value),
								radio( 8, value),
								radio( 9, value),
								radio(10, value),
								radio(11, value)
							)
						}

						widget.previousValue	= value;
					}
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let value	= element.find('.color:checked').val();

				return (_.isNil(value) || value === '-') ? null : +value;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	colorGroup(options?: Widget.ColorGroup.Options, element?: JQuery): Widget.ColorGroup.Widget
}

interface JQuery
{
	colorGroup(...args: any[]):		any;
}
