namespace Factories
{
/**
	@Overview
	An "Entity Presentation" packages together details about an entity that we show to the user.
	At minimum, it has the user friendly display names for the entity and its properties.
	Its property list order can be used to direct systems how to show the properties.
	You can subclass the EntityPresentation and PropertyPresentation classes to attach more details,
	such as watermarks, style sheets, and icon names.

	There can be multiple Entity Presentation packages for a single Entity type,
	using a Theme name to differentiate them. If a package is not found for a theme, the user can elect
	to have it fallback to the map in another theme.
*/


	export abstract class BaseElementPresentation
	{
		constructor(internalName: string, displayName?: string, unsupportedAppTypes?: Array<string|Applications.Application>)
		{
			if (!internalName)
				throw new Declarations.ArgumentError('internalName is required.');
			this.InternalName = internalName;
			this.DisplayName = _.defaultTo(displayName, null);
			if (!_.isNil(unsupportedAppTypes))
				this.RemoveAppTypes(unsupportedAppTypes);
		}
		/**
		The actual property name on the entity or the actual entity name.
		*/
		public InternalName: string;

		/**
		The display name. If null, use the InternalName.
		*/
		public DisplayName: string;

		/**
		 * Retrieves the right name.
		 */
		public getDisplayName(): string
		{
			if (this.DisplayName)
				return this.DisplayName;
			return this.InternalName;
		}

		/**
		Supported by these app types.
		Initialized with all apps.
		*/
		public AppTypes: Array<string> = [
			Applications.SpeechApplication.$type,
			Applications.SmsApplication.$type,
			Applications.EmailApplication.$type
			];

		public RemoveAppType(type: string|Applications.Application)
		{
			if (type instanceof Applications.Application)
				this.AppTypes.removeValue(type.$type);
			else
				this.AppTypes.removeValue(type);
		}
		public RemoveAppTypes(types: Array<string|Applications.Application>)
		{
			for (let i = 0; i < types.length; i++)
				this.RemoveAppType(types[i]);
		}

	}

/**
	Characterizes the type of data contained by a property.
*/
	export enum TypeAbstraction
	{
		Single,
		Enum,
		Class,
		List,
		StringDictionary,	// A Dictionary with keys of String
		NumberDictionary	// A Dictionary with keys of Number
	}

	export const TypeName_String = 'string';
	export const TypeName_Boolean = 'boolean';
	export const TypeName_Number = 'number';
	export const TypeName_Date = 'date';

	/**
	 * Presentation for a property.
	 */
	export class PropertyPresentation extends BaseElementPresentation
	{
		constructor(propertyName: string, typeName: string, 
			typeAbstraction? : TypeAbstraction, displayName?: string, unsupportedAppTypes?: Array<string|Applications.Application>)
		{
			super(propertyName, displayName, unsupportedAppTypes);
			this.TypeName = typeName;
			this.TypeAbstraction = _.defaultTo(typeAbstraction, TypeAbstraction.Single);
		}

		public get PropertyName(): string
		{
			return this.InternalName;
		}

		/**
		The name of the data type. It can be a real type name, like "number" and "string"
		or a usage of it, like "integer" and "postal code".
		When TypeAbstraction is List, this should be the type of items in the list.
		When TypeAbstraction is a Dictionary, this is the type of the value in the dictionary.
		It could hold a comma delimited list of type names for polymorphism.
		*/
		public TypeName: string;

		/**
		Characterizes the type of a property: single value, an enumerated type, list,
		or dictionary.
		*/
		public TypeAbstraction: TypeAbstraction;

	}

	/**
	 * Presentation for an Entity.
	 */
	export class EntityPresentation extends BaseElementPresentation
	{
		constructor(entityName: string, displayName?: string, unsupportedAppTypes?: Array<string|Applications.Application>)
		{
			super(entityName, displayName, unsupportedAppTypes);
		}

		public get EntityName(): string
		{
			return this.InternalName;
		}

		/**
		Any properties to show to the user. This does not have to be all properties
		and can vary based on the theme.
		A list of PropertyPresentations in the order registered.
		*/
		protected OrderedProperties: Array<PropertyPresentation> = [];

		public addProperty(propertyName: string, typeName: string, typeAbstraction? : TypeAbstraction, displayName?: string, unsupportedAppTypes?: Array<string|Applications.Application>)
		{
			this.addPropertyPresentation(new PropertyPresentation(propertyName, typeName, typeAbstraction, displayName, unsupportedAppTypes));
		}

		public addPropertyPresentation(propertyPresentation: PropertyPresentation)
		{
			this.OrderedProperties.push(propertyPresentation);
		}

		/**
		 * Gets the named propertyPresentation for the requested name.
		 * @param propertyName
		 * @returns the found object or null.
		 */
		public getProperty(propertyName: string): PropertyPresentation
		{
			for (let i = 0; i < this.OrderedProperties.length; i++)
			{
				if (this.OrderedProperties[i].InternalName === propertyName)
					return this.OrderedProperties[i];
			}
			return null;
		}

		/**
		 * Gets an array of PropertyPresentation items, in the order they were registered.
		 */
		public getProperties(): Array<PropertyPresentation>
		{
			return this.OrderedProperties;
		}

		/**
		 * Gets an array of PropertyPresentation items, in the order they were registered.
		 */
		public getPropertiesByAppType(type: string|Applications.Application): Array<PropertyPresentation>
		{
			let appType: string = type instanceof Applications.Application ? type.$type : <string>type;
			return this.OrderedProperties.filter((value: PropertyPresentation)=> value.AppTypes.includes(appType));
		}

	}


	/**
	Represents the mapping between each Entity type name and its EntityPresentation.
	They are all part of the same theme.
	*/
	declare type NameToEntityMap = StringDictionary<EntityPresentation>;

	/**
	 * 
	 * Factory that hosts the EntityPresentations and associates them with themes.
	 */
	export class EntityPresentationFactory
	{

		/**
		Singleton to an instance of EntityPresentationFactory.
		*/
		public static get Default(): EntityPresentationFactory
		{
			if (!this._default)
			{
				this._default = new EntityPresentationFactory();
			}
			return this._default;
		}
		private static _default = null;


		/**
		Storage for the registered maps. The outer data structure maps a single theme name
		to the NameToEntityMap. 
		*/
		private _themeMaps: StringDictionary<NameToEntityMap> = {};

		/**
		 * Each enum type should register itself in this.
		 * @param themeName - If null, the Default theme is selected.
		 * @param entityPresentation - The presentation details about the Entity.
		 */
		public register(themeName: string, entityPresentation: EntityPresentation)
		{
			themeName = _.defaultTo(themeName, Declarations.ThemeName.Default);
			if (this._themeMaps[themeName] === undefined)
			{
				this._themeMaps[themeName] = {};
			}

			let themeContainer = this._themeMaps[themeName];
			themeContainer[entityPresentation.InternalName] = entityPresentation;
		}

		/**
		 * Returns true when the combination of theme and typename are registered.
		 * @param themeName
		 * @param typeName
		 */
		public isRegistered(themeName: string, typeName: string): boolean
		{
			themeName = _.defaultTo(themeName, Declarations.ThemeName.Default);
			if (this._themeMaps !== undefined)
			{
				return this._themeMaps[themeName][typeName] !== undefined;
			}

			return false;
		}

		
		/**
		 * Each enum type should register itself in this.
		 * A wrapper around EntityPresentationFactory.Default.register.
		 * @param themeName - If null, the Default theme is selected.
		 * @param entityPresentation - The presentation details about the Entity.
		 */
		public static define(themeName: string, entityPresentation: EntityPresentation)
		{
			EntityPresentationFactory.Default.register(themeName, entityPresentation);
		}

		/**
		 * Retrieves the EntityPresentation for the given typename and themes
		 * @param themeName - If an array, it will search those themes in the order supplied.
		 * @param typeName - The name of the entity.
		 * @return The found Presentation from the first matching theme or null if not found.
		 */
		public getEntityPresentation(themeName: string|Array<string>, typeName: string): EntityPresentation
		{
			let themeNames:Array<string> = _.isArray(themeName) ? themeName : [_.defaultTo(themeName, Declarations.ThemeName.Default)];
			let partialName = '.' + typeName;
			for (let i = 0; i < themeNames.length; i++)
			{
				let themeMap = this._themeMaps[themeNames[i]];
				if (themeMap)
				{
					if (themeMap[typeName])
						return themeMap[typeName];
				}
			}
			return null;

		}
		/**
		 * Retrieves the PropertyPresentation for the given typename, property name and themes
		 * @param themeName - If an array, it will search those themes in the order supplied.
		 * @param typeName - The name of the entity.
		 * @param propertyName - The name of the property.
		 * @return The found Presentation from the first matching theme or null if not found.
		 */
		public getPropertyPresentation(themeName: string|Array<string>, typeName: string, propertyName: string): PropertyPresentation
		{
			let entityPresentation = this.getEntityPresentation(themeName, typeName);
			if (entityPresentation)
				return entityPresentation.getProperty(propertyName);
			return null;

		}

		/**
		 * Retrieves all PropertyPresentations for the given typename name and themes
		 * @param themeName - If an array, it will search those themes in the order supplied.
		 * @param typeName - The name of the entity.
		 * @return The found Presentation from the first matching theme or null if typename not found.
		 */
		public getPropertyPresentations(themeName: string|Array<string>, typeName: string, appType: string): Array<PropertyPresentation>
		{
			let entityPresentation = this.getEntityPresentation(themeName, typeName);
			if (entityPresentation)
				return entityPresentation.getPropertiesByAppType(appType);
			return null;

		}


	}

}