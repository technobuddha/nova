namespace Widget.UIcontrol_hidden
{
	export interface Options	extends Widget.UIControl.Options
	{
		value?:							string;
	}

	export interface Widget		extends Widget.UIControl.Widget
	{
		options:						Options;
	}

	$.widget
	(	'eliza.UIcontrol_hidden',
		$.eliza.UIcontrol,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				rowClass:	'hidden'
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();
				element
				.addClass('UIcontrol_hidden')
				.attr('type',	'hidden')
				.val(options.value);
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol_hidden: JQueryUI.Widget;
}

interface JQuery
{
	UIcontrol_hidden(...args: any[]):		any;
}