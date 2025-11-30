namespace Widget.UIcontrol_hiddenfield
{
	export interface Options	extends Widget.UIControl.Options
	{
		value?:									string;
	}

	export interface Widget		extends Widget.UIControl.Widget
	{
		options:								Options;
	}

	// Providers a <input type='hidden' > field for UIControl Collection.
	$.widget
	(	'eliza.UIcontrol_hiddenfield',
		$.eliza.UIcontrol,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();
				element
				.data('value',		options.value)
				.attr('type',			'hidden')
				.val(options.value);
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
			//#region overide(undoable) _setStateValue
			_setStateValue:				function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element._val(value).trigger('update');
				element.data('value',	value);
			},
			//#endregion
			//#region val
			val:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				if(arguments.length > 0)
				{
					element
					.data('value',	arguments[0]);

					return element._val(arguments[0]);
				}
				else
					return element._val();
			}
			//#endregion Methods
		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol_hiddenfield: JQueryUI.Widget;
}

interface JQuery
{
	UIcontrol_hiddenfield(...args: any[]):		any;
}

