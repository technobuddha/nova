namespace Views.DiffResults.ListOfDefinitionsTreeNodeContainer
{
/**
	View for the ListOfDefinitionsTreeNodeContainer entity, used by the diffEntity widget.
*/

	export class View
		extends Views.DiffResults.BaseEntity.View<Widget.ListOfDefinitionsTreeNodeContainerDiffEntity.Widget>
	{
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
		}

		public displayValue(): void
		{
			//this.ParentEntity.empty().append(	
			//	$('<span class="ListOfDefinitionsTreeNode">').text(this.Widget.friendlyName())
			//);
		}

	}
}


