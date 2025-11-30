namespace Views.DiffResults.ConditionExpression
{
/**
	View for the ConditionExpression module component, used by the diffEntity widget.
*/
	export const PropertyConditionDefinition = 'conditionDefinition';
	export const PropertyConditionOperator = 'conditionOperator';
	export const PropertyConditionValues = 'conditionValues';
	export const PropertyDateElements = 'conditionDateElements';
	export const PropertyDateValueSource = 'conditionDateValueSource';
	export const PropertyNumberOfDays = 'conditionNumberOfDays';
	export const PropertyRelationOperator = 'conditionRelationOperator';
	export const PropertyIntervalDateElements = 'conditionIntervalDateElements';

	export class View
		extends Views.DiffResults.BaseEntity.View<Widget.ConditionExpressionDiffEntity.Widget>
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
			parentEntity.append(	
				$('<div class="conditionExpression">')
					.append( $('<div name="if" class="action">').toggleClass('when', this.Widget.options.When) )
					.append
					(	$(`<div name="${PropertyConditionDefinition}">`).factoryLookup(
						{
							Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
							ParentOptions: this.Widget.options,
							OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'ConditionVariable'),	// Propertyname differs dramatically from the value used in the name field...
							ChildOptions: { FieldStyle: Declarations.StyleName.Definition }
						}) 
					)
					.append($(`<div name="${PropertyDateElements}">`).factoryLookup({
							Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
							ParentOptions: this.Widget.options,
							OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'DateElements'),	// Propertyname differs dramatically from the value used in the name field...
							ChildOptions: { FieldStyle: Declarations.StyleName.Dropdown }
						})
					)
					.append
					(
						$(`<div name="${PropertyConditionOperator}" >`).factoryLookup(
						{
							Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
							ParentOptions: this.Widget.options,
							OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyConditionOperator),
							ChildOptions: { 
								FieldStyle: Declarations.StyleName.Dropdown,
								FieldOptions: {
								}
							}
						}) 
					)
					.append(
						$('<div class="dateIntervalContainer">')
							.append( $(`<div name="${PropertyNumberOfDays}">`).factoryLookup(
						{
							Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
							ParentOptions: this.Widget.options,
							OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'NumberOfDays'),
							ChildOptions: { 
								FieldStyle: Declarations.StyleName.InputEditor,
							}
							}))
							.append($('<span>').text(' days '))
							.append( $(`<div name="${PropertyRelationOperator}">`).factoryLookup(
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'RelationOperator'),
								ChildOptions: { 
									FieldStyle: Declarations.StyleName.Dropdown,
									FieldOptions: {
									}
								}
							}))
					)
					.append($('<div>').addClass('valuesContainer')
						.append($('<span name="conditionValuesPrefix">'))
						.append
						(	$(`<div name="${PropertyConditionValues}">`).factoryLookup(
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyConditionValues),
								ChildOptions: { FieldStyle: Declarations.StyleName.ConditionValues }
							})
						)
					)
					.append($(`<div name="${PropertyIntervalDateElements}">`)
							.addClass('indicator')
							.factoryLookup({
							Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
							ParentOptions: this.Widget.options,
							OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'DateElements'),	// Propertyname differs dramatically from the value used in the name field...
							ChildOptions: { FieldStyle: Declarations.StyleName.Dropdown }
						})
					)

				);
		}


		public displayValue(model: VersionDifferences.EntityDifferenceResult): void
		{
			let isDateExp = model.EntityName === 'ConditionDateExpression';
			if (isDateExp)
			{
				let dElement = <VersionDifferences.ConditionDateElementsEnum>
					model.getPropertyValue('DateElements', this.DiffSide);
				let enumValues: Factories.EnumTypeMap = null;
				switch (dElement)
				{
					case VersionDifferences.ConditionDateElementsEnum.MONTH:
						enumValues = Conditions.ConditionExpressionUtilities._monthNameValueMap;
						break;
					case VersionDifferences.ConditionDateElementsEnum.DAYOFWEEK:
						enumValues = Conditions.ConditionExpressionUtilities._dayOfWeekNameValueMap;
						break;
				}
				let cValues = this.ParentEntity.find(`[name=${PropertyConditionValues}]`);
				cValues.conditionValuesDiffField('option', 'EnumValues', enumValues);
				// while the value was set earlier, we have changed an option
				cValues.conditionValuesDiffField('setValue', model.getProperty('ConditionValues').Differences[0]);

			}
			let isIntervalExp = model.EntityName === 'ConditionDateIntervalExpression';
			if (!isIntervalExp)
			{
				this.ParentEntity.find('.dateIntervalContainer').css('display', 'none');
				this.ParentEntity.find(`[name=${PropertyIntervalDateElements}]`).css('display', 'none');
			}
			this.ParentEntity.find('.conditionExpression')
				.toggleClass('dateExpression', isDateExp)
				.toggleClass('dateIntervalExpression', isIntervalExp);
			super.displayValue(model);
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
				case 'ValueSource':
					//this.ParentEntity.find('conditionValuesPrefix').text(
					//	propertyValue.getValue(this.DiffSide) === VersionDifferences.ConditionDateValueSource ?
					//	'the value from&nbsp;' : '';
					break;
			}
		}


	}
}


