namespace Widget.ScheduleDiffEntity
{
/**
	Handles the Schedule Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.scheduleDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ScheduleDiffEntity.Widget>
			{
				return new Views.DiffResults.Schedule.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	scheduleDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	scheduleDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.scheduleDiffEntity, Declarations.ThemeName.Definitions, 'Schedule');
