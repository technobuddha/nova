namespace Widget.branchComponentInserter
{
	export interface Options extends Widget.ComponentInserter.Options
	{
		owner: 'condition'|'moduleSelect';
	}

	export interface Widget extends Widget.ComponentInserter.Widget
	{
		options:						Options;
		value:							ModuleComponents.ModuleComponent | Array<ModuleComponents.ModuleComponent>;

	}

	$.widget
	(	'eliza.branchComponentInserter',
		$.eliza.componentInserter,
		<Widget>
		{
			
			options:
			<Options>{
				owner: 'condition'
			},
			//#region _create
			_create:				function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('branchComponentInserter')
				;
			},
			//#endregion
			//#region override(inserter) _createInserter
			_createInserter:							function(options)
			{
				let widget		= <Widget>this;
				return $('<div>').branchComponentInserter($.extend(options, { owner: widget.options.owner }));
			},
			//#endregion
			//#region _menu
			_menu:						function(moduleType, mcOptions)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let menuItems	= [] as Array<Widget.ComponentInserter.MenuItem>;
				switch (widget.options.owner)
				{
					case 'moduleSelect':
						let selectCondition	= new ModuleComponents.SelectConditionBlock();

				return	[
							selectCondition.branchInserterMenu(moduleType, mcOptions, true),
						];
					default:	// 'condition'
						let condition	= new ModuleComponents.ConditionBlock();
						let otherwise	= new ModuleComponents.Otherwise();

				return	[
							condition.branchInserterMenu(moduleType, mcOptions, true),
							otherwise.branchInserterMenu(moduleType, mcOptions, element.is(':last-child'))
						];
				}
			},
			//#endregion
			//#region _animateProperties
			_animateProperties:				function(menus)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let desired	= 120;
				let css		= <StringDictionary<string>>{};

				if(element.closest('.assembly').hasClass('flowchart'))
				{
					desired = 160;

					css['min-width']	= '260px';
				}

				//This calculation is based on stuff defined in CSS
				//  15: The height of an menu element
				//  70: The width  of an menu element
				let height	= desired + 15 * Math.ceil(element.parent().width() / (70 * menus.length));
				css['min-height']	= height + 'px';

				return css;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	branchComponentInserter: JQueryUI.Widget;
}

interface JQuery
{
	branchComponentInserter(...args: any[]):		any;
}

