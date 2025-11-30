namespace Widget.ConditionGroupDiffEntity
{
/**
	Handles the ConditionGroup child entity of the ConditionBlock module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.conditionGroupDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ConditionGroupDiffEntity.Widget>
			{
				return new Views.DiffResults.ConditionGroup.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	conditionGroupDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	conditionGroupDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.conditionGroupDiffEntity, Declarations.ThemeName.ScriptDocument, 'ConditionGroup');
