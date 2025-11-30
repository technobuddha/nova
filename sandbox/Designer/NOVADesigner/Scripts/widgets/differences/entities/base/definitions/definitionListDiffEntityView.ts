namespace Views.DiffResults.DefinitionList
{
/**
	View for the DefinitionList Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.DefinitionListDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'definitionList';
		}
		protected definitionTypeName(): string
		{
			return 'definition list';
		}

	}
}


