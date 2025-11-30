namespace Views.DiffResults.ModuleCase
{
/**
	View for the ModuleCase module component, used by the diffEntity widget.
*/
	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.ModuleCaseDiffEntity.Widget>
	{
		public create(): void
		{
			super.create();
			this.ParentEntity.addClass('block');
		}
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			parentEntity.append(	
				$('<div name="case">')
				.append($('<span class="action">').text('Case'))
			);
		}
		protected moduleComponentType(): string
		{
			return 'moduleCase';
		}


	}
}


