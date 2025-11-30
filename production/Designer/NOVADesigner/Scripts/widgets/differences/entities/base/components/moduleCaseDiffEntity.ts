namespace Widget.ModuleCaseDiffEntity
{
/**
	Handles the ModuleCase Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.moduleCaseDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ModuleCaseDiffEntity.Widget>
			{
				return new Views.DiffResults.ModuleCase.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	moduleCaseDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	moduleCaseDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.moduleCaseDiffEntity, Declarations.ThemeName.ScriptDocument, 'ModuleCase');
