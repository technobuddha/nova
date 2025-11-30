namespace Widget.ModuleSelectDiffEntity
{
/**
	Handles the ModuleSelect Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.moduleSelectDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ModuleSelectDiffEntity.Widget>
			{
				return new Views.DiffResults.ModuleSelect.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	moduleSelectDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	moduleSelectDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.moduleSelectDiffEntity, Declarations.ThemeName.ScriptDocument, 'ModuleSelect');
