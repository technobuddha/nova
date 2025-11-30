namespace Widget.NoteDiffEntity
{
/**
	Handles the Note Component module.

	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.noteDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.NoteDiffEntity.Widget>
			{
				return new Views.DiffResults.Note.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	noteDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	noteDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.noteDiffEntity, Declarations.ThemeName.ScriptDocument, 'Note');

