namespace Widget.Paragraph
{
	export interface Options extends Widget.Editor.Options
	{
	}

	export interface Widget extends Widget.Editor.Widget
	{
		options:				Options;

	}

	$.widget
	(	'eliza.paragraph',
		$.eliza.editor,
		<Widget>
		{
			//#region _create
			_create:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element.addClass('paragraph')
			}
			//#endregion
		}
	);
}

interface JQuery
{
	paragraph(...args: any[]):														any;
}

interface JQueryElizaNamespace
{
	paragraph(options?: Widget.Paragraph.Options, element?: JQuery): Widget.Paragraph.Widget;
}
