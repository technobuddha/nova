namespace Widget.ScriptSnippetDiffEntity
{
/**
	Handles the ScriptSnippet Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.scriptSnippetDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.ScriptSnippetDiffEntity.Widget>
			{
				return new Views.DiffResults.ScriptSnippet.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	scriptSnippetDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	scriptSnippetDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.scriptSnippetDiffEntity, Declarations.ThemeName.ScriptDocument, 'ScriptSnippet');
