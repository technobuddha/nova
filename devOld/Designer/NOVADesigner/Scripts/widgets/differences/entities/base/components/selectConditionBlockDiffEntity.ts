namespace Widget.SelectConditionBlockDiffEntity
{
/**
	Handles the SelectConditionBlock child entity of the SelectConditionBlock module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.selectConditionBlockDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.SelectConditionBlockDiffEntity.Widget>
			{
				return new Views.DiffResults.SelectConditionBlock.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	selectConditionBlockDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	selectConditionBlockDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.selectConditionBlockDiffEntity, Declarations.ThemeName.ScriptDocument, 'SelectConditionBlock');
