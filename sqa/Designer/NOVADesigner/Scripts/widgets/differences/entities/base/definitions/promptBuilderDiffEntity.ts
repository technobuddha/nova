namespace Widget.PromptBuilderDiffEntity
{
/**
	Handles the PromptBuilder Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.promptBuilderDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.PromptBuilderDiffEntity.Widget>
			{
				return new Views.DiffResults.PromptBuilder.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	promptBuilderDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	promptBuilderDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.promptBuilderDiffEntity, Declarations.ThemeName.Definitions, 'PromptBuilder');
