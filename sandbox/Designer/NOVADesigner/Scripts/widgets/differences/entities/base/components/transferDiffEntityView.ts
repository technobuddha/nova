namespace Views.DiffResults.Transfer
{
/**
	View for the Transfer module component, used by the diffEntity widget.
*/
	export const PropertyTransferType = 'transferType';
	export const PropertyLiveAgentApplication = 'liveAgentApplication';
	export const PropertyTransferLabel = 'transferLabel';
	export const PropertyTransferNumber = 'transferNumber';
	export const PropertyIntro = 'intro';
	export const PropertyMusic = 'music';
	export const PropertyIvrNavigation = 'ivrNavigation';
	export const PropertyWhisper = 'whisper';
	export const PropertyPresence = 'presence';
	export const PropertyPostAccept = 'postAccept';

	export const ContainerTransferType = 'transferType';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.TransferDiffEntity.Widget>
	{
		public create(): void
		{
			super.create();
			this.ParentEntity.attr(ContainerTransferType, Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'TransferType', VersionDifferences.TransferTypeEnum.UNKNOWN));
		}
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			// Visibility of individual elements is style sheet driven.
			// It depends on the ParentEntity having the 'transferType' attribute established.
			parentEntity.append
			(	$(`<div name="${PropertyTransferLabel}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyTransferLabel),
					ChildOptions: { FieldStyle: Declarations.StyleName.TransferLabel }
				}) 
			)
			.append
			(	$(`<div name="${PropertyTransferType}">`).factoryLookup(
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyTransferType),
					ChildOptions: { 
						FieldStyle: Declarations.StyleName.Dropdown,
						FieldOptions: {
							// EnumValues: TransferTypeStringMap
						}
					}
				}) 
			)
			.append
			(	$(`<div name="${PropertyLiveAgentApplication}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'LiveAgentApplication'),
				}) 
			)
			.append
			(	$(`<div name="${PropertyTransferNumber}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyTransferNumber),
					ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
				}) 
			)
			.append
			(	$(`<div name="${PropertyIntro}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyIntro),
					ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
				}) 
			)
			.append
			(	$(`<div name="${PropertyMusic}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyMusic),
					ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
				}) 
			)
			.append
			(	$(`<div name="${PropertyIvrNavigation}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyIvrNavigation),
					ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
				}) 
			)
			.append
			(	$(`<div name="${PropertyWhisper}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyWhisper),
					ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
				}) 
			)
			.append
			(	$(`<div name="${PropertyPresence}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyPresence),
					ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
				}) 
			)
			.append
			(	$(`<div name="${PropertyPostAccept}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyPostAccept),
					ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
				}) 
			);
		}
		protected moduleComponentType(): string
		{
			return 'transfer';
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
				case 'transferType':
					let transferType = <number>propertyValue.getValue(this.DiffSide);
					this.ParentEntity.attr(ContainerTransferType, Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'TransferType', transferType));
					break;
			}
		}

	}
}


