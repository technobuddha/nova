namespace Views.DiffResults.BaseComponentEntity
{
/**
	Abstract base class for developing Views for Module component Entities.

	It is associated with data in the EntityDifferenceResult class.
*/
	export abstract class View<TWidget extends Widget.DiffEntity.Widget>
		extends Views.DiffResults.BaseEntity.View<TWidget>
	{
		/**
		Creates the HTML, except for showing the data itself,
		attached to the parent element.
		Usually called from the Widget's create method.
		*/
		public create(): void
		{
			super.create();
			let self = this;
			this.ParentEntity
				.addClass('moduleComponent')
				.attr('type', this.moduleComponentType());
				//.on
				//(	'mouseover',
				//	function(event)
				//	{
				//		event.stopPropagation();
				//		self.ParentEntity.addClass('hover');
				//	}
				//)
				//.on
				//(	'mouseout',
				//	function(event)
				//	{
				//		event.stopPropagation();
				//		self.ParentEntity.removeClass('hover');
				//	}
				//)

		}

		/**
		 * Creates the content immediately below the parent
		   all the way down to the "content" tag which is returned.
		 * @param element
		 */
		protected createContentWrapper() : JQuery
		{
			let contentParent = $('<div class="content">');
			this.ParentEntity.append
			(	$('<div class="border">')
				.append(contentParent)
			);
			return contentParent;
		}

		/**
		 * Value that is assigned to the type attribute on the moduleComponent HTML node.
		 */
		protected abstract moduleComponentType(): string
		

//		/**
//		Updates the HTML to reflect the data for a given property.
//		Generally you will create properties that wrap around this function.
//		*/
//		public setValue(propertyName: string, propertyValue: any)
//		{
//		}

	}
}


