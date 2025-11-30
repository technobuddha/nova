namespace Views.DiffResults.Statement
{
/**
	View for the Statement module component, used by the diffEntity widget.
*/
	export const PropertyTags = 'tags';
	export const PropertyPrompt = 'prompts';


	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.StatementDiffEntity.Widget>
	{


		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			parentEntity.append
				(	$(`<div name="${PropertyTags}">`).factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyTags),
						ChildOptions: { FieldStyle: Declarations.StyleName.Tags }
					}) 
				)
				.append
				(	$(`<div name="${PropertyPrompt}">`).factoryLookup( 
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyPrompt),
						ChildOptions: { FieldStyle: Declarations.StyleName.PromptList }
					}) 

				)

		}
		protected moduleComponentType(): string
		{
			return 'statement';
		}

	}
}


