namespace Views.DiffResults.WhenCondition
{
/**
	View for the WhenCondition variation of the ComponentBlock module component, used by the diffEntity widget.
*/

	export class View
		extends Views.DiffResults.ConditionBlock.View
	{
		
		/*
		Updates the HTML to reflect the data for a given property.
		Generally you will create properties that wrap around this function.
		*/
/*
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
*/
		public createChildPropertyWidget(propertyValue: VersionDifferences.BaseDifferenceResult, 
			extendElement: JQuery, childOptions?: Widget.DiffProperty.Options,
				matcher?: UI.WidgetMatcher): Widget.BaseDiffResult.Widget
		{				
			childOptions =  _.defaultTo(childOptions, {});
			(<any>childOptions).When = true;
			let result = super.createChildPropertyWidget(propertyValue, extendElement,
				childOptions, matcher);
			return result;
		}


	}
}


