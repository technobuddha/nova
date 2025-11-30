namespace Factories
{
	/**
	Represents the mapping between enumerated values (numbers)
	and their user friendly text.
	One of these exists for each enumerated type + theme.
	*/
	export declare type EnumTypeMap = NumberDictionary<string>;

	/**
	Represents the mapping between one enumerated type name and its EnumTypeMap.
	*/
	declare type NameToEnumTypeMap = StringDictionary<EnumTypeMap>;

	/**
	 * Maps the name of an Enumerated Type to a NumberDictionary<string>.
	 * Each dictionary defines all enumerated values (numbers as the keys)
	 * to the string shown to the user representing those values.
	 * There can be multiple maps for a single Enumerated Type, using a Theme name
	 * to differentiate them. If a map is not found for a theme, the user can elect
	 * to have it fallback to the map in another theme.
	 * While the enumerated types have a full .net namespace and name, 
	 * code that retrieves a map can supply a shortened name, so long as it exactly
	 * matches the trailing text of the full name. For example,
	 * "Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionOperator"
	 * will match to "ConditionOperator" and "Objects.Conditions.ConditionOperator", but not
	 * to "jects.Conditions.ConditionOperator".
	 */
	export class EnumTypeMapsFactory
	{

		/**
		Singleton to an instance of EnumTypeMapsFactory.
		*/
		public static get Default(): EnumTypeMapsFactory
		{
			if (!this._default)
			{
				this._default = new EnumTypeMapsFactory();
			}
			return this._default;
		}
		private static _default = null;


		/**
		Storage for the registered maps. The outer data structure maps a single theme name
		to the NameToEnumTypeMap. 
		*/
		private _themeMaps: StringDictionary<NameToEnumTypeMap> = {};

		/**
		 * Each enum type should register itself in this.
		 * @param themeName - If null, the Default theme is selected.
		 * @param typeName - The full name of the enumerated type.
		 * @param enumTypeMap - The map.
		 */
		public register(themeName: string, typeName: string, enumTypeMap: EnumTypeMap)
		{
			themeName = _.defaultTo(themeName, Declarations.ThemeName.Default);
			if (this._themeMaps[themeName] === undefined)
			{
				this._themeMaps[themeName] = {};
			}

			let themeContainer = this._themeMaps[themeName];
			themeContainer[typeName] = enumTypeMap;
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
		 * A wrapper around EnumTypeMapsFactory.Default.register.
		 * @param themeName - If null, the Default theme is selected.
		 * @param typeName - The full name of the enumerated type.
		 * @param enumTypeMap - The map.
		 */
		public static define(themeName: string, typeName: string, enumTypeMap: EnumTypeMap)
		{
			EnumTypeMapsFactory.Default.register(themeName, typeName, enumTypeMap);
		}

		/**
		 * Retrieves the map for the given typename and themes
		 * @param themeName - If an array, it will search those themes in the order supplied.
		 * @param typeName - Can be a partial name, matching the ending segments of the full name.
		 * If a partial name, it must include all text up to the preceding period, such
		 * as "Object.Conditions.ConditionOperator" supports "ConditionOperator" and "Conditions.ConditionOperator"
		 * but not "tions.ConditionOperator".
		 * @return The found typename from the first matching theme or null if not found.
		 */
		public getMap(themeName: string|Array<string>, typeName: string): EnumTypeMap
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
					for (let item in themeMap)
					{
						if (item.endsWith(partialName))
							return themeMap[item];
					}
				}
			}
			return null;

		}

		/**
		 * Retrieves the string for the value of the enumerated type
		 * @param themeName - If an array, it will search those themes in the order supplied.
		 * @param typeName - Can be a partial name, matching the ending segments of the full name.
		 * If a partial name, it must include all text up to the preceding period, such
		 * as "Object.Conditions.ConditionOperator" supports "ConditionOperator" and "Conditions.ConditionOperator"
		 * but not "tions.ConditionOperator".
		 * @return The string or null if not found.
		 */
		public getEnumMapName(themeName: string|Array<string>, typeName: string, enumValue: number): string
		{
			let enumTypeMap = this.getMap(themeName, typeName);
			if (enumTypeMap)
				return _.defaultTo(enumTypeMap[enumValue], null);
			return null;

		}

	}

}