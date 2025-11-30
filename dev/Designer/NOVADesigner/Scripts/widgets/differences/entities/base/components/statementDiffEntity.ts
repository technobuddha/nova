namespace Widget.StatementDiffEntity
{
/**
	Handles the Statement Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.statementDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.StatementDiffEntity.Widget>
			{
				return new Views.DiffResults.Statement.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	statementDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	statementDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.statementDiffEntity, Declarations.ThemeName.ScriptDocument, 'Statement');
