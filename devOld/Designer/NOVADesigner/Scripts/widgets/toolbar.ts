namespace Widget.Toolbar
{
	export interface Options
	{
	}

	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:																						Options;

		state:																							StringDictionary<string>;
		pageBar:																						Array<Tools.Item>;
		paneBar:																						Array<Tools.Item>;

		render(pane: Widget.Pane.Widget, pageTools: Array<Tools.Item>, paneTools: Array<Tools.Item>):	void;
		update(pane: Widget.Pane.Widget):																void;
	}

	$.widget
	(	'eliza.toolbar',
		//<Widget>
		{
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget.state	= {};
				widget.pageBar	= [];
				widget.paneBar	= [];

				element
				.addClass('toolbar')
				;
			},
			//#endregion
			//#region render
			render:		function(pane, pageTools, paneTools)
			{
				let widget		= <Widget>this;
				let element		= widget.element.empty();
				widget.pageBar	= pageTools;
				widget.paneBar	= paneTools;

				if(widget.pageBar)
					element.append( _.map(widget.pageBar, (tool) => tool.render(pane, widget.state)) );
				if(widget.paneBar)
					element.append( _.map(widget.paneBar, (tool) => tool.render(pane, widget.state)) );
			},
			//#endregion
			//#region update
			update:				_.debounce
			(	function(pane)
				{
					let widget	= <Widget>this;

					if (widget.pageBar)
					{
						Tools.RibbonSection.fixActive(pane, widget.pageBar, widget.state);
						_.each(widget.pageBar, (tool) => tool.update(pane, widget.state));
					}
					if (widget.paneBar)
					{
						Tools.RibbonSection.fixActive(pane, widget.paneBar, widget.state);
						_.each(widget.paneBar, (tool) => tool.update(pane, widget.state));
					}
				},
				250,
				{
					maxWait:	1000,
					trailing:	true,
				}
			),
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	toolbar: JQueryUI.Widget;
}

interface JQuery
{
	toolbar(...args: any[]):		any;
}
