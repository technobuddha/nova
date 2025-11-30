namespace Views.DiffResults.ModuleTreeNodeContainer
{
/**
	View for the ModuleTreeNodeContainer entity, used by the diffEntity widget.
*/

	export class View
		extends Views.DiffResults.BaseEntity.View<Widget.ModuleTreeNodeContainerDiffEntity.Widget>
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
			//	$('<span class="ModuleTreeNode">').text(this.Widget.friendlyName())
			//);
		}

	}
}


