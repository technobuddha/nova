namespace Widget.UIcontrol_checkbox
{
	export interface Options	extends Widget.UIControl.Options
	{
	}

	export interface Widget		extends Widget.UIControl.Widget
	{
		options:							Options;
		defaultElement:						string;

		setValue(value: boolean):			JQueryPromise<void>;
		getValue():							boolean;
	}

	$.widget
	(	'eliza.UIcontrol_checkbox',
		$.eliza.UIcontrol,
		<Widget>
		{
			//#region _create
			defaultElement:					'<input>',
			_create:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();
				element
				.addClass('UIcontrol_checkbox')
				.attr('type',		'checkbox')
				.attr('tabindex',	'0')
				.on
				(	'click',
					function()
					{
						widget.do(() => element.data('value', element.prop('checked')));
						widget.validate();
						element.trigger('update');
					}
				);
			},
			//#endregion
			//#region override(undoable)  _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(readonly);

				element.attr('disabled',	readonly ? 'disabled' : null);
			},
			//#endregion
			//#region override(undoable) _getStateValue
			_getStateValue:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.data('value');
			},
			//#endregion
			//#region override(undoable) _getStateSelect
			_getStateSelect:			function()
			{
				return null;
			},
			//#endregion
			//#region override(undoable) _setStateValue
			_setStateValue:				function(value, operation)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element
				.prop('checked',	value)
				.data('value',		value)
				.trigger('update')
				;

				widget.validate();
			},
			//#endregion
			//#region override(undoable) _setStateSelect
			_setStateSelect:			$.noop,
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(_.isBoolean(value))
					{
						element
						.prop('checked',	value)
						.data('value',		value)
						;

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a boolean argument');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.prop('checked');
			}
			//#endregion

		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol_checkbox(options?: Widget.UIcontrol_checkbox.Options, element?: JQuery): Widget.UIcontrol_checkbox.Widget;
}

interface JQuery
{
	UIcontrol_checkbox(...args: any[]):		any;
}
