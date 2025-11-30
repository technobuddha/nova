namespace Views.DiffResults.Question
{
/**
	View for the Question module component, used by the diffEntity widget.
*/
	export const PropertyEnableAMD = 'enableAMD';
	export const PropertyEnableDTMF = 'enableDTMF';
	export const PropertyQuestionType = 'questionType';
	export const PropertyQuestionLabel = 'questionLabel';
	export const PropertyQuestionTags = 'questionTags';
	export const PropertyQuestionPrompt = 'questionPrompt';
	export const PropertyDisplayText = 'displayText';
	export const PropertySemantics = 'semantics';
	export const PropertyHoldPrompt = 'holdPrompt';
	export const PropertyReadyPrompt = 'readyPrompt';
	export const PropertyVerification = 'verification';
	export const PropertyVerificationType = 'verificationType';
	export const PropertyPardonMes = 'pardonMes';
	// these two don't appear in this theme but belong in the Properties Sheet.
	export const PropertyLoopTimeout = 'loopTimeout';
	export const PropertyMaxTimeout = 'maxTimeout';

	export const ContainerQuestionType = 'questionType';



	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.QuestionDiffEntity.Widget>
	{
		public create(): void
		{
			super.create();
			this.ParentEntity.attr(ContainerQuestionType, Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'QuestionType', VersionDifferences.QuestionTypeEnum.Normal));
		}

		/**
		 * Creates the content immediately below the parent
		   all the way down to the "content" tag which is returned.
		 * @param element
		 */
		protected createContentWrapper() : JQuery
		{
			return this.ParentEntity;
		}

		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			// Visibility of individual elements is style sheet driven.
			// It depends on the ParentEntity having the 'questionType' attribute established.
			parentEntity.append
			(
				$('<div class="indicators">')
					.append
					(	$(`<div name="${PropertyEnableAMD}">`)
						.text('AMD').factoryLookup( 
						{
							Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
							ParentOptions: this.Widget.options,
							OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyEnableAMD),
							ChildOptions: { FieldStyle: Declarations.StyleName.Indicator }
						}) 
					)
					.append
					(	$(`<div name="${PropertyEnableDTMF}">`)
						.text('DTMF').factoryLookup( 
						{
							Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
							ParentOptions: this.Widget.options,
							OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyEnableDTMF),
							ChildOptions: { FieldStyle: Declarations.StyleName.Indicator }
						}) 
					)
				)
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="hold" class="action">')
							.text('HOLD')
						)
						.append
						(	$(`<div name="${PropertyQuestionLabel}" >`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyQuestionLabel),
								ChildOptions: { FieldStyle: Declarations.StyleName.QuestionLabel }
							}) 
						)
						.append
						(	$(`<div name="${PropertyQuestionTags}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyQuestionTags),
								ChildOptions: { FieldStyle: Declarations.StyleName.Tags }
							}) 
						)
						.append
						(	$(`<div name="${PropertyQuestionPrompt}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyQuestionPrompt),
								ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
							}) 

						)
						.append
						(	$(`<div name="${PropertyDisplayText}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyDisplayText),
								ChildOptions: { FieldStyle: Declarations.StyleName.Paragraph }
							}) 

						)
						.append
						(	$(`<div name="${PropertyHoldPrompt}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyHoldPrompt),
								ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
							}) 

						)
						.append
						(	$(`<div name="${PropertyReadyPrompt}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyReadyPrompt),
								ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
							}) 

						)
						.append
						(	$(`<div name="${PropertySemantics}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertySemantics),
								ChildOptions: { FieldStyle: Declarations.StyleName.Semantics }
							}) 

						)
						.append
						(	$(`<div name="${PropertyVerification}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyVerification),
								ChildOptions: { FieldStyle: Declarations.StyleName.Definition }
							}) 

						)
						.append
						(	$(`<div name="${PropertyVerificationType}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyVerificationType),
								ChildOptions: { 
									FieldStyle: Declarations.StyleName.Dropdown,
									FieldOptions: {
										//EnumValues: Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.FriendlyNames, 'VerificationType')	//!!PENDING
									}
								}
							}) 

						)
						.append
						(	$(`<div name="${PropertyPardonMes}">`).factoryLookup( 
							{
								Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
								ParentOptions: this.Widget.options,
								OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyPardonMes),
								ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
							}) 

						)
					)
				)
		}
		protected moduleComponentType(): string
		{
			return 'question';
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
				case 'QuestionType':
					let questionType = <number>propertyValue.getValue(this.DiffSide);
					this.ParentEntity.attr(ContainerQuestionType, Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'QuestionType', questionType));
					break;
			}
		}

	}
}


