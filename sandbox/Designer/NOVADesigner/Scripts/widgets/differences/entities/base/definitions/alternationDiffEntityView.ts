namespace Views.DiffResults.Alternation
{
/**
	View for the Alternation Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.AlternationDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'alternation';
		}
	}
}


