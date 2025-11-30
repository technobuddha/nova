namespace Widget.ReviewMenu
{
	export interface Options extends Widget.StateAware.Options
	{
	}

	export interface Widget		extends Widget.StateAware.Widget
	{
		options:								Options;

		_target(node: JQuery, command: string):	void;
	}

	$.widget
	(	'eliza.reviewMenu',
		$.eliza.stateAware,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				widget._super();

				element
				.addClass('reviewMenu')
				.append
				(	$('<div class="ui-icon eliza-icon-review-view">')
				)
				.on
				(	'click',
					function()
					{
						$('.reviewNotesDisplay').reviewNotesDisplay('restore').reviewNotesDisplay('openNote', $(this).closest('.moduleComponent').prop('id'));
					}
				)
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	reviewMenu: JQueryUI.Widget;
}

interface JQuery
{
	reviewMenu(...args: any[]):		any;
}