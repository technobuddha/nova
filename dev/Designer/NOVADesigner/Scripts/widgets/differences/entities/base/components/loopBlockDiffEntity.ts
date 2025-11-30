namespace Widget.LoopBlockDiffEntity
{
/**
	Handles the LoopBlock Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.loopBlockDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.LoopBlockDiffEntity.Widget>
			{
				return new Views.DiffResults.LoopBlock.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	loopBlockDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	loopBlockDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.loopBlockDiffEntity, Declarations.ThemeName.ScriptDocument, 'LoopBlock');
