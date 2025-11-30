namespace Widget.DefinitionListDiffEntity
{
/**
	Handles the DefinitionList Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.definitionListDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.DefinitionListDiffEntity.Widget>
			{
				return new Views.DiffResults.DefinitionList.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	definitionListDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	definitionListDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.definitionListDiffEntity, Declarations.ThemeName.Definitions, 'DefinitionList');
