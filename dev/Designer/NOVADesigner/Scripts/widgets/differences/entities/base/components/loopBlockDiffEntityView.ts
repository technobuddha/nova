namespace Views.DiffResults.LoopBlock
{
/**
	View for the LoopBlock module component, used by the diffEntity widget.
*/
	export const PropertyLoopType = 'loopType';
	export const PropertyLoopCount = 'loopCount';
	export const PropertyLoopTime = 'loopTime';


	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.LoopBlockDiffEntity.Widget>
	{
		public create()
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
			// differs from original which uses <ul> because that is determined by the widget
			parentEntity.append(	
				$('<div class="details">')
				.append
				(	$('<div name="loop" class="action">')
					.text('Loop')
				)
				.append
				(	$('<div name="for" class="description">')
					.text('for')
				)
				.append
				(	$('<div name="loopType">').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyLoopType),
						ChildOptions: { 
							FieldStyle: Declarations.StyleName.Dropdown,
							FieldOptions: {
								//EnumValues: Factories.EnumTypeMapsFactory.Default.getMap(null, 'LoopType')	//!!PENDING: remove
							}
						}
					}) 
				)
				.append( $('<div name="of" class="description">').text('of') )
				.append
				(
					$('<div name="loopCount" >').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyLoopCount),
						ChildOptions: { FieldStyle: Declarations.StyleName.InputEditor }
					}) 
				)
				.append // while .inputEditor is used elsewhere, here it will use stringDiffField.
				(	$('<div name="loopTime" >').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyLoopTime),					  
						ChildOptions: { FieldStyle: Declarations.StyleName.Time }
					}) 
					.hide()
				)	
			);
		}
		protected moduleComponentType(): string
		{
			return 'loopBlock';
		}

		/**
		Updates the HTML to reflect the data for a given property.
		Generally you will create properties that wrap around this function.
		*/
		public setPropertyValue(propertyName: string, propertyValue: VersionDifferences.PropertyDifferenceResult)
		{
			super.setPropertyValue(propertyName, propertyValue);
			switch (propertyName)
			{
				case 'LoopType':
					let loopTypeVal = this.getChildElement(PropertyLoopType).text();
					this.getChildElement(PropertyLoopCount).toggle(loopTypeVal === 'Count');
					this.getChildElement(PropertyLoopTime).toggle(loopTypeVal === 'Time');
					break;
			}
		}


	}
}


