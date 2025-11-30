namespace Views.DiffResults.ConditionBlock
{
/**
	View for the ConditionBlock module component, used by the diffEntity widget.
*/
	export const PropertyCondition = 'condition';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.ConditionBlockDiffEntity.Widget>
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
				$(`<div name="${PropertyCondition}">`).addClass('condition')
			);
		}
		protected moduleComponentType(): string
		{
			return 'conditionBlock';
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
				case 'Condition':
					let entityDiffResult = <VersionDifferences.EntityDifferenceResult>this.getValue(PropertyCondition, propertyValue);
					this.createChildPropertyWidget(entityDiffResult,
						this.ParentEntity.find(`[name=${PropertyCondition}]`),
						{ // child Entity options...
						},
						Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(
							null, entityDiffResult.EntityName));
					break;
			}
		}


	}
}


