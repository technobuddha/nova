namespace Views.DiffResults.ModuleAction
{
/**
	View for the ModuleAction module component, used by the diffEntity widget.
*/
	export const PropertyActionType = 'actionType';
	export const PropertyTime = 'time';
	export const PropertyActionDefinition = 'actionDefinition';
	export const PropertyActionValue = 'actionValue';
	export const PropertyCallResult = 'callResult';
	export const PropertyLanguage = 'language';
	export const PropertyActionOperator = 'operator';
	export const PropertyTarget = 'target';

	export const ContainerActionType = 'actiontype';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.ModuleActionDiffEntity.Widget>
	{
		public create()
		{
			super.create();
			this.ParentEntity.addClass('moduleAction').attr(ContainerActionType,
				Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'ModuleActionType', VersionDifferences.ActionTypeEnum.UNKNOWN));

		}
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			// Visibility of individual elements is style sheet driven.
			// It depends on the ParentEntity having the 'actiontype' attribute established.
			parentEntity.append(	
				$('<div class="details">')
				.append
				(	$('<div name="actionType">').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyActionType),
						ChildOptions: { 
							FieldStyle: Declarations.StyleName.Dropdown,
							FieldOptions: {
								//EnumValues: Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.FriendlyNames, 'ModuleActionType')	//!!PENDING: remove
							}
						}
					}) 
				)
				.append
				(	$('<div name="time">').factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyTime),
						ChildOptions: { FieldStyle: Declarations.StyleName.Time }
					}) 
				)
				.append
				(
					$('<div name="actionDefinition">').factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyActionDefinition),
						ChildOptions: { FieldStyle: Declarations.StyleName.Definition }
					}) 
				)
				.append
				(	$('<div name="operator" class="action">').factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyActionOperator),
						ChildOptions: { FieldStyle: Declarations.StyleName.Dropdown }
					}) 
					.text('TO')
				)
				.append
				(	$('<div name="actionValue">').factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyActionValue),
						ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
					}) 
				)
				.append
				(	$('<div name="callResult">').factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyCallResult),
						ChildOptions: { FieldStyle: Declarations.StyleName.Dropdown }
					}) 
				)
				.append
				(	$('<div name="language">').factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyLanguage),
						ChildOptions: { FieldStyle: Declarations.StyleName.Language }
					}) 
				)
				.append
				(	$('<div class="action" name="andExitModule">')
					.text('And Exit Module')
				)
				.append
				(	$('<div name="target">').factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyTarget),
						ChildOptions: { 
							FieldStyle: Declarations.StyleName.Dropdown,
						}
					}) 
				)
			);
		}
		protected moduleComponentType(): string
		{
			return 'moduleAction';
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
				case 'ActionType':
					let actionType = <number>propertyValue.getValue(this.DiffSide);
					this.ParentEntity.attr(ContainerActionType, Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'ModuleActionType', actionType));
					break;
			}
		}


	}
}


