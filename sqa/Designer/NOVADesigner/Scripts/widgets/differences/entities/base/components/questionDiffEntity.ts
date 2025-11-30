namespace Widget.QuestionDiffEntity
{
/**
	Handles the Question Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.questionDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.QuestionDiffEntity.Widget>
			{
				return new Views.DiffResults.Question.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	questionDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	questionDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.questionDiffEntity, Declarations.ThemeName.ScriptDocument, 'Question');
