namespace Views.DiffResults.GoTo
{
/**
	View for the GoTo module component, used by the diffEntity widget.
*/
	export const PropertyReference = 'reference';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.GoToDiffEntity.Widget>
	{
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			// differs from original which uses <ul> because that is determined by the widget
			parentEntity.append(	
				$('<span class="WidgetHolder" name="' + PropertyReference + '">').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'Target'),	//!!different property name on source
						ChildOptions: { FieldStyle: Declarations.StyleName.Dropdown }
					}) 	
			);
		}
		protected moduleComponentType(): string
		{
			return 'goto';
		}

		/**
		Updates the HTML to reflect the data for a given property.
		Generally you will create properties that wrap around this function.
		*/
		public setPropertyValue(propertyName: string, propertyValue: VersionDifferences.PropertyDifferenceResult)
		{
			super.setPropertyValue(propertyName, propertyValue);
			//switch (propertyName)
			//{
			//	case PropertyReference:
			//		let gotoStringOptions = <Widget.DiffProperty.Options>{
			//			'FieldStyle': Declarations.StyleName.Dropdown
			//		};
			//		this.createChildPropertyWidget(propertyValue, 
			//			this.ParentEntity.find('[name=' + PropertyReference + ']'),
			//			gotoStringOptions);
			//		break;
			//}
		}

	}
}


