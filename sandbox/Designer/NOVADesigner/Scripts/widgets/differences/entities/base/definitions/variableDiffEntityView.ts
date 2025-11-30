namespace Views.DiffResults.Variable
{
/**
	View for the Variable Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.VariableDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'variable';
		}
	}
}


