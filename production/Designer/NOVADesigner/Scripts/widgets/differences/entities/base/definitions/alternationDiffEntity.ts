namespace Widget.AlternationDiffEntity
{
/**
	Handles the Alternation Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.alternationDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.AlternationDiffEntity.Widget>
			{
				return new Views.DiffResults.Alternation.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	alternationDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	alternationDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.alternationDiffEntity, Declarations.ThemeName.Definitions, 'Alternation');
