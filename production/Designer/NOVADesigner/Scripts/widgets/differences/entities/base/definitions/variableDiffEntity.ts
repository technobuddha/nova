namespace Widget.VariableDiffEntity
{
/**
	Handles the Variable Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.variableDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.VariableDiffEntity.Widget>
			{
				return new Views.DiffResults.Variable.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	variableDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	variableDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.variableDiffEntity, Declarations.ThemeName.Definitions, 'Variable');
