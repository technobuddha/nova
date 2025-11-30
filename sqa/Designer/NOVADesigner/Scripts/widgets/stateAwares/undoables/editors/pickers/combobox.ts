namespace Widget.Combobox
{
	export interface Options extends Widget.Picker.Options
	{
	}

	export interface Widget extends Widget.Picker.Widget
	{
		options:					Options;
	}

	$.widget
	(	'eliza.combobox',
		$.eliza.picker,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				limitToChoices:			false,
				validateChoices:		false,
				showMatchesOnly:		true,
				trim:					true,
				highlightWhenEmpty:		false,
			},
			//#endregion
			//#region _create
			_create:	function()
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('combobox')
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	combobox(options?: Widget.Combobox.Options, element?: JQuery): Widget.Combobox.Widget;
}

interface JQuery
{
	combobox(...args: any[]):		any;
}
