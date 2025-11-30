namespace Widget.ConditionBlockDiffEntity
{
/**
	Handles the ConditionBlock child entity of the ConditionBlock module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.conditionBlockDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ConditionBlockDiffEntity.Widget>
			{
				return new Views.DiffResults.ConditionBlock.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	conditionBlockDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	conditionBlockDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.conditionBlockDiffEntity, Declarations.ThemeName.ScriptDocument, 'ConditionBlock');
