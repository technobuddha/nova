namespace VersionDifferences
{
	export namespace FieldViews
	{
		export const option_IntegerUseGrouping = 'useGrouping';
	/**
	 * FieldView for integer values, including optionally the state of null or undefined.
	 */
		export class IntegerFieldViewOptions extends BaseFieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(option_IntegerUseGrouping, true);
			}
			/**
			Whether to use grouping separators, such as thousands separators
			*/
			public get UseGrouping(): boolean
			{
				return this.get(option_IntegerUseGrouping);
			}
			public set UseGrouping(value: boolean)
			{
				this.set(option_IntegerUseGrouping, value);
			}

		}

		export class IntegerFieldView extends BaseFieldView<number>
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
				let cleanedInteger = _.toInteger(value);
				element.text(cleanedInteger.toLocaleString(null, 
					{
						style: 'decimal',
						useGrouping: this.Options.UseGrouping,
						maximumFractionDigits: 0
					}));
			}

			public get Options(): IntegerFieldViewOptions
			{
				return <IntegerFieldViewOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return IntegerFieldViewOptions;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, IntegerFieldView, null, null, viewSOC.FieldViewCreator);
	}
}