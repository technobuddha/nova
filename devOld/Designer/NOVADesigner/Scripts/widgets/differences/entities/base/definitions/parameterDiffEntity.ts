namespace Widget.ParameterDiffEntity
{
/**
	Handles the Parameter Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.parameterDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ParameterDiffEntity.Widget>
			{
				return new Views.DiffResults.Parameter.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	parameterDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	parameterDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.parameterDiffEntity, Declarations.ThemeName.Definitions, 'Parameter');
