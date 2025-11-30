namespace Views.DiffResults.ModuleSelect
{
/**
	View for the ModuleSelect module component, used by the diffEntity widget.
*/

	export const PropertyModuleLabel = 'label';
	export const PropertyModuleDefinitionName = 'definition';
	export const PropertyModuleInitialSequenceNumber = 'initialSequenceNumber';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.ModuleSelectDiffEntity.Widget>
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
			parentEntity.append($('<span name="select" class="action">').text('Select'));
			parentEntity.append(
				$(`<div name="${PropertyModuleLabel}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'Label'),
					ChildOptions: { FieldStyle: Declarations.StyleName.Paragraph }
				})
			);
			parentEntity.append(
				$('<div name="on" class="description">')
				.text('on')
			);
			parentEntity.append(
				$(`<div name="${PropertyModuleDefinitionName}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'DefinitionName'),
					ChildOptions: { FieldStyle: Declarations.StyleName.Definition }
				}) 
			);
			parentEntity.append(
				$('<span>').addClass('label').text('Initial sequence number'),
				$(`<span name="${PropertyModuleInitialSequenceNumber}">`).factoryLookup( 
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'InitialSequenceNumber'),
				}) 
			);

		}
		protected moduleComponentType(): string
		{
			return 'moduleSelect';
		}


	}
}


