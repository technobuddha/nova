namespace Widget.WhenConditionDiffEntity
{
/**
	Handles the WhenCondition child entity of the WhenCondition module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.ConditionBlockDiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.whenConditionDiffEntity',
		$.eliza.conditionBlockDiffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.WhenConditionDiffEntity.Widget>
			{
				return new Views.DiffResults.WhenCondition.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	whenConditionDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	whenConditionDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.whenConditionDiffEntity, Declarations.ThemeName.ScriptDocument, 'WhenCondition');
