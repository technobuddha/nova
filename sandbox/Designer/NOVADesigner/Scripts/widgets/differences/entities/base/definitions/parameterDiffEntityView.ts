namespace Views.DiffResults.Parameter
{
/**
	View for the Parameter Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.ParameterDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'parameter';
		}

		protected definitionTypeName(): string
		{
			return 'dynamic variable';
		}
	}
}


