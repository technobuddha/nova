namespace Views.DiffResults.Constant
{
/**
	View for the Constant Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.ConstantDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'constant';
		}
	}
}


