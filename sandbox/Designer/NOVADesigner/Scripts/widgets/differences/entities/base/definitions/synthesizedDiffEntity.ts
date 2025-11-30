namespace Widget.SynthesizedDiffEntity
{
/**
	Handles the Synthesized Component module.
	It is associated with data in the EntityDifferenceResult class.
*/


	export interface Widget extends Widget.DiffEntity.Widget
	{
	}

	$.widget
	(	'eliza.synthesizedDiffEntity',
		$.eliza.diffEntity,
		<Widget>
		{
			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.SynthesizedDiffEntity.Widget>
			{
				return new Views.DiffResults.Synthesized.View();
			},
		}
	);


}


interface JQueryElizaNamespace
{
	synthesizedDiffEntity: JQueryUI.Widget;
}

interface JQuery
{
	synthesizedDiffEntity(...args: any[]):		any;
}

Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
	$.eliza.synthesizedDiffEntity, Declarations.ThemeName.Definitions, 'Synthesized');
