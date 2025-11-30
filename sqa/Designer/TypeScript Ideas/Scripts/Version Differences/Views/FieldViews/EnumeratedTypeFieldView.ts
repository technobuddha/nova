namespace VersionDifferences
{
	export namespace FieldViews
	{
		export const option_EnumValues = 'enumValues';

	/**
	 * FieldView for integer values associated with an enumerated type, including optionally the state of null or undefined.
	   The values are converted into their string equivalent, so long as the "EnumValues" option is setup.
	   If it is not, it outputs the integer value.
	 */
		export class EnumeratedTypeFieldViewOptions extends BaseFieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(option_EnumValues, null);
			}
			/**
			Provides text representations for each enumerated value.
			This dictionary's keys must be integers that match to the numeric value.
			It can contain gaps in the array.
			The values are strings with HTML, allowing for images and style sheets applied to individual items.
			*/
			public get EnumValues(): NumberDictionary<string>
			{
				return this.get(option_EnumValues);
			}
			public set EnumValues(value: NumberDictionary<string>)
			{
				this.set(option_EnumValues, value);
			}

		}

		export class EnumeratedTypeFieldView extends BaseFieldView<number>
		{
			/**
			Ensures the number shows only the whole number part. 
			If decimal, it truncates the value.
			*/
			protected updateElementWithValue(element: JQuery, value: number)
			{
				if (_.isNil(value))
				{
					if (!this.tryWhenNull(element))
						element.html('&nbsp;');
					return;
				}
				let enumValues = this.Options.EnumValues;
				if (enumValues && enumValues[value] !== undefined)
				{
					element.html(enumValues[value]);
				}
				else
					element.text(value.toLocaleString(null, 
						{
							style: 'decimal',
							useGrouping: false,
							maximumFractionDigits: 0
						}));
			}

			public get Options(): EnumeratedTypeFieldViewOptions
			{
				return <EnumeratedTypeFieldViewOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return EnumeratedTypeFieldViewOptions;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, EnumeratedTypeFieldView, null, null, viewSOC.FieldViewCreator);
	}
}