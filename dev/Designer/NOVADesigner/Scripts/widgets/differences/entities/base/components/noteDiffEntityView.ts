namespace Views.DiffResults.Note
{
/**
	View for the Note module component, used by the diffEntity widget.
*/
	export const PropertyNoteString = 'noteString';
	export const PropertyInternalNote = 'internalNote';
	export const PropertyToDo = 'toDo';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.NoteDiffEntity.Widget>
	{
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			// differs from original which uses <ul> because that is determined by the widget
			parentEntity.append(	
				$('<span class="WidgetHolder" name="' + PropertyNoteString + '">').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyNoteString),
						ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
					}) 	
			);
		}
		protected moduleComponentType(): string
		{
			return 'note';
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
				case 'InternalNote':
					let internalNoteOptions = <Widget.DiffProperty.Options>{
						'FieldStyle': Declarations.StyleName.LimitedBoolean,
						'FieldOptions': <Widget.BooleanDiffField.Options>{ 
							TrueClass: 'internal', 
							FalseClass: '' 
						} 
					};
					this.createChildPropertyWidget(propertyValue, this.ParentEntity, internalNoteOptions);
					break;
				case 'ToDo':
					let todoOptions = <Widget.DiffProperty.Options>{
						'FieldStyle': Declarations.StyleName.LimitedBoolean,
						'FieldOptions': <Widget.BooleanDiffField.Options>{ 
							TrueClass: 'todo', 
							FalseClass: '' 
						} 
					};
					this.createChildPropertyWidget(propertyValue, this.ParentEntity, todoOptions);
					break;
			}
		}

	}
}


