namespace Widget.assemblyComponentInserter
{
	export interface Options extends Widget.ComponentInserter.Options
	{
	}

	export interface Widget extends Widget.ComponentInserter.Widget
	{
		options:						Options;
	}

	$.widget
	(	'eliza.assemblyComponentInserter',
		$.eliza.componentInserter,
		<Widget>
		{
			//#region _create
			_create:				function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('assemblyComponentInserter')
			},
			//#endregion
			//#region override(inserter) _createInserter
			_createInserter:							function(options)
			{
				return $('<div>').assemblyComponentInserter(options);
			},
			//#endregion
			//#region _menu
			_menu:					function(moduleType, mcOptions)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let module	= options.module();

		return	_.sortBy
				(	[
						new ModuleComponents.ConditionBlock().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.GoTo().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.LoopBlock().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.ModuleAction().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.ModuleCase().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.Note().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.Question().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.ScriptSnippet().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.Statement().componentInserterMenu(moduleType, mcOptions),
						new ModuleComponents.Transfer().componentInserterMenu(moduleType, mcOptions)
					],
					(menu) => menu.text.toLowerCase()
				);
			},
			//#endregion
			//#region _animateProperties
			_animateProperties:				function(menus)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let desired	= 120;

				if(element.closest('.assembly').hasClass('flowchart'))
					desired = 130;

				let width	= element.parent().width();

				//This calculation is based on stuff defined in CSS
				//  15: The height of an menu element
				//  70: The width  of an menu element
				let height	= desired + 15 * Math.ceil(width / (70 * menus.length));

				return { 'height': height + 'px', 'width': width + 'px' };
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	assemblyComponentInserter: JQueryUI.Widget;
}

interface JQuery
{
	assemblyComponentInserter(...args: any[]):		any;
}