namespace Views.DiffResults.Synthesized
{
/**
	View for the Synthesized Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.SynthesizedDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'synthesized';
		}
	}
}


