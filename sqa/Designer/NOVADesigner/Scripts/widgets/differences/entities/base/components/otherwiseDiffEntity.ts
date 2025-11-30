namespace Widget.OtherwiseDiffEntity
{
/**
	Handles the Otherwise Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.otherwiseDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.OtherwiseDiffEntity.Widget>
			{
				return new Views.DiffResults.Otherwise.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	otherwiseDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	otherwiseDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.otherwiseDiffEntity, Declarations.ThemeName.ScriptDocument, 'OtherwiseBlock');
