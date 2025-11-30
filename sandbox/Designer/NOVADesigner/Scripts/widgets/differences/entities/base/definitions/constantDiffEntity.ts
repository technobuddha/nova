namespace Widget.ConstantDiffEntity
{
/**
	Handles the Constant Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.constantDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ConstantDiffEntity.Widget>
			{
				return new Views.DiffResults.Constant.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	constantDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	constantDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.constantDiffEntity, Declarations.ThemeName.Definitions, 'Constant');
