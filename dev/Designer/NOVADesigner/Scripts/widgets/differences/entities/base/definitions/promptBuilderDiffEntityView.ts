namespace Views.DiffResults.PromptBuilder
{
/**
	View for the Constant Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.PromptBuilderDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'promptBuilder';
		}

		protected definitionTypeName(): string
		{
			return 'prompt builder';
		}

	}
}


