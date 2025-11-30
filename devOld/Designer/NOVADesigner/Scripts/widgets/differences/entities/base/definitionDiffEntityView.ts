namespace Views.DiffResults.BaseDefinitionEntity
{

	export enum RetrieveFromEnum
	{
		UNKNOWN = 0,
		User = 1,
		System = 2,
		Question = 3,
		Internal = 4
	}

	export var RetrieveFromStringMap: NumberDictionary<string> = {};
	RetrieveFromStringMap[RetrieveFromEnum.UNKNOWN] = 'UNKNOWN';
	RetrieveFromStringMap[RetrieveFromEnum.User] = 'User';
	RetrieveFromStringMap[RetrieveFromEnum.System] = 'System';
	RetrieveFromStringMap[RetrieveFromEnum.Question] = 'Question';
	RetrieveFromStringMap[RetrieveFromEnum.Internal] = 'Internal';

/**
	Abstract base class for developing Views for Definition Entities
*/
	export abstract class View<TWidget extends Widget.DiffEntity.Widget>
		extends Views.DiffResults.BaseEntity.View<TWidget>
	{
		/**
		Creates the HTML, except for showing the data itself,
		attached to the parent element.
		Usually called from the Widget's create method.
		*/
		public create(): void
		{
			super.create();
			let self = this;
			this.ParentEntity
				.addClass('definitionItem')
				.attr('type', this.definitionType());
		}

		/**
		 * Creates the content immediately below the parent
		   all the way down to the "content" tag which is returned.
		 * @param element
		 */
		protected createContentWrapper() : JQuery
		{
			let contentParent = $('<div class="content">');
			this.ParentEntity.append
			(	$('<div class="border">')
				.append(contentParent)
			);
			return contentParent;
		}
		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected createContent(parentEntity: JQuery)
		{
			parentEntity.append($('<div>').attr('name', 'definitionicon'));
			parentEntity.append($('<div>').attr('name', 'definitionname').factoryLookup(
				{
					Matcher: UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult),
					ParentOptions: this.Widget.options,
					OnCreated: (w: Widget.BaseWithFactory.Widget) => this.attachChildWidget(w, 'Name'),
				}));
			parentEntity.append($('<div>').attr('name', 'definitiontype').html(this.definitionTypeName()));
		}
		/**
		 * Value that is assigned to the type attribute on the definition HTML node.
		 */
		protected abstract definitionType(): string;

		/**
		 * The name shown to the user for the type of definition.
		 */
		protected definitionTypeName(): string
		{
			return this.definitionType();
		}

		/**
		Provides the entire entity or model from which to update the HTML.
		Usually setPropertyValue updates individual property values while
		this lets visuals that depend on other data to happen.
		*/
		public displayValue(model: VersionDifferences.EntityDifferenceResult): void
		{
			super.displayValue(model);
			// resolve the icon on definitionicon
			let iconContainer = this.ParentEntity.find('[name=definitionicon]');
			iconContainer.addClass('ui-icon');
			let iconClass = 'eliza-icon-definitions';
			switch (model.EntityName)
			{
				case 'Alternation':
					iconClass = 'eliza-icon-alternation';
					break;
				case 'Constant':
				case 'Synthesized':
					iconClass = 'eliza-icon-constant';
					break;
				case 'PromptBuilder':
					iconClass = 'eliza-icon-builder';
					break;
				case 'DefinitionList':
					iconClass = 'eliza-icon-list';
					break;
				default:
				let retrieveFrom = model.getPropertyValue('RetrieveFrom', this.DiffSide);
				switch (retrieveFrom)
				{
					case RetrieveFromEnum.Internal:
						iconClass = 'eliza-icon-internal';
						break;
					case RetrieveFromEnum.System:
						iconClass = 'eliza-icon-system';
						break;
					case RetrieveFromEnum.User:
						iconClass = 'eliza-icon-user';
						break;
					case RetrieveFromEnum.Question:
						iconClass = 'eliza-icon-question';
						break;
					default:
						if (model.EntityName === 'Schedule')
							iconClass = 'eliza-icon-schedule';
						break;
				}
			}
			iconContainer.addClass(iconClass);


/*
						.addClass
						(	(definition instanceof Definitions.Alternation)																? 'eliza-icon-alternation'
						:	(	(definition instanceof Definitions.Constant)
							||	(definition instanceof Definitions.Synthesized)
							)																											? 'eliza-icon-constant'
						:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'Internal')			? 'eliza-icon-internal'
						:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'System')			? 'eliza-icon-system'
						:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'User')				? 'eliza-icon-user'
						:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'Question')			? 'eliza-icon-question'
						:	(definition instanceof Definitions.Schedule)																? 'eliza-icon-schedule'
						:																												  'eliza-icon-definitions'
						)
*/
		}

		
		/**
		Updates the HTML to reflect the data for a given property.
		Generally you will create properties that wrap around this function.
		*/
/*
		public setPropertyValue(propertyName: string, propertyValue: any)
		{
			switch (propertyName)
			{
				case 'Name':
					this.Widget.element.find('[name=definitionname]').paragraphDiffField(propertyValue);
					break;
			}
		}
*/
	}
}


