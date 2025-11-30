namespace Views.DiffResults.ScriptSnippet
{
/**
	View for the ScriptSnippet module component, used by the diffEntity widget.
*/
	export const PropertyFunctionName = 'functionName';
	export const PropertyDescription = 'description';
	export const PropertyScriptContent = 'scriptContent';

	export class View
		extends Views.DiffResults.BaseComponentEntity.View<Widget.ScriptSnippetDiffEntity.Widget>
	{

		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
/*
			This presentation dramatically differs from the content view because
			its fields should be shown.
			Alternatively, we can move functionName and ScriptContent exclusively
			into the PropertiesSheet.
*/
			parentEntity
				.append( $('<div name="description">').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyDescription),
						ChildOptions: { FieldStyle: Declarations.StyleName.Paragraph }
					}));
/* These are in the property sheet
				.append( $('<div name="functionName">').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyFunctionName),
						ChildOptions: { FieldStyle: Declarations.StyleName.Paragraph }
					}))	
				.append( $('<div name="scriptContent">').factoryLookup(
					{
						Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
						ParentOptions: this.Widget.options,
						OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, PropertyScriptContent),
						ChildOptions: { FieldStyle: Declarations.StyleName.Paragraph }
					}));
*/
		}
		protected moduleComponentType(): string
		{
			return 'scriptSnippet';
		}

	}
}


