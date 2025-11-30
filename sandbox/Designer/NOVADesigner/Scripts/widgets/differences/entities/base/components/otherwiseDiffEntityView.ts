namespace Views.DiffResults.Otherwise
{
/**
	View for the Otherwise module component, used by the diffEntity widget.
*/

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.OtherwiseDiffEntity.Widget>
	{
		public create(): void
		{
			super.create();
			this.ParentEntity.addClass('block').attr('branchType', 'otherwise');
		}
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			parentEntity.append(	
				$('<div name="condition">').addClass('action').text('Otherwise')
			);
		}
		protected moduleComponentType(): string
		{
			return 'otherwise';
		}

	}
}


