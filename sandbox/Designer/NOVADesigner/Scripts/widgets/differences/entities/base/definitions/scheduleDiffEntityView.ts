namespace Views.DiffResults.Schedule
{
/**
	View for the Schedule Definition entity, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseDefinitionEntity.View<Widget.ScheduleDiffEntity.Widget>
	{
		protected definitionType(): string
		{
			return 'schedule';
		}
	}
}


