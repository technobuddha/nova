namespace Views.DiffResults.SelectConditionBlock
{
/**
	View for the SelectConditionBlock module component, used by the diffEntity widget.
*/
	export const PropertySelectConditionLabel = 'label';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.SelectConditionBlockDiffEntity.Widget>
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
			// the factory does not setup the widget until it knows the data type in setValue
				$(`<div name="${PropertySelectConditionLabel}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'Label'),
				}) 
			);
		}
		protected moduleComponentType(): string
		{
			return 'selectConditionBlock';
		}


	}
}


