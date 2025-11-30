namespace Widget.GoToDiffEntity
{
/**
	Handles the GoTo Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.gotoDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.GoToDiffEntity.Widget>
			{
				return new Views.DiffResults.GoTo.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	gotoDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	gotoDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.gotoDiffEntity, Declarations.ThemeName.ScriptDocument, 'GoTo');
