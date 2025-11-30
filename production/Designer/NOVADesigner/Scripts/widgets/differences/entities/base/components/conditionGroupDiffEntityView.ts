namespace Views.DiffResults.ConditionGroup
{
/**
	View for the ConditionGroup entity associated with the ConditionBlock module component, used by the diffEntity widget.

	This class is a bit different as it manages a list of child objects to form a tree.
	Elsewhere, child component modules are managed externally from a component module.
*/
	export const PropertyConditionConjunction = 'conditionConjunction';
	export const PropertyChildConditions = 'conditions';


	export class View
		extends Views.DiffResults.BaseEntity.View<Widget.ConditionGroupDiffEntity.Widget>
	{
		public create()
		{
			super.create();
			this.ParentEntity.addClass('condition');
		}

		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			parentEntity.append
			(
				$('<div class="conditionGroup">')
					
					.append
					(	$('<div class="contents">')
						.append
						(	$('<div class="conditionConjunction">')
							.append( $('<div name="if" class="action">') )
							.append
							(	$(`<div name="${PropertyConditionConjunction}">`).factoryLookup(
								{
									Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
									ParentOptions: this.Widget.options,
									OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyConditionConjunction),
									ChildOptions: { 
										FieldStyle: Declarations.StyleName.Dropdown,
										FieldOptions: {
											// EnumValues: Factories.EnumTypeMapsFactory.Default.getMap(null, 'ConditionConjunction')	//!!PENDING: Remove
										}
									}
								}) 
							)
							.append
							(	$('<div name="ofTheFollowing" class="description">')
								.text('of the following conditions:')
							)

						)
						.append($(`<table name="${PropertyChildConditions}">`)	)
					)
					//#endregion
				);
		}
		protected moduleComponentType(): string
		{
			return 'conditionGroup';
		}

		/*
		Updates the HTML to reflect the data for a given property.
		Generally you will create properties that wrap around this function.
		*/
		public setPropertyValue(propertyName: string, propertyValue: VersionDifferences.PropertyDifferenceResult)
		{
			super.setPropertyValue(propertyName, propertyValue);
			switch (propertyName)
			{
				case 'Conditions':
					let hostTableElement = this.ParentEntity.find(`[name=${PropertyChildConditions}]`);
				// Expected data: PropertyValue.Differences only has TreeNodeDiffResults
					if (propertyValue.Differences)
						for (let i = 0; i < propertyValue.Differences.length; i++)
						{
							let containerElement = $('<tr>');
							hostTableElement.append(containerElement);
							this.createChildPropertyWidget(propertyValue.Differences[i],
								containerElement,
								<Widget.DiffTree.Options>{ 
									// child Entity options...
									ShowLeftColumn: false,
									NestingWidth: 20,
									NestingDepth: 1,
									ShowOriginal: this.DiffSide === Declarations.VersionDifferences.DiffSide.Original,
									ShowRevision: this.DiffSide === Declarations.VersionDifferences.DiffSide.Revision,
									TableHostElement : hostTableElement
								},
								UI.WidgetFactory.createMatcher(null, null));
						}
					break;
			}
		}
	}
}


