namespace Widget.ModuleActionDiffEntity
{
/**
	Handles the ModuleAction Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.moduleActionDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ModuleActionDiffEntity.Widget>
			{
				return new Views.DiffResults.ModuleAction.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	moduleActionDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	moduleActionDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.moduleActionDiffEntity, Declarations.ThemeName.ScriptDocument, 'ModuleAction');
