namespace VersionDifferences
{
	export namespace FieldViews
	{
		export const option_MinimumFractionDigits = 'minimumFractionDigits';
		export const option_MaximumFractionDigits = 'maximumFractionDigits';
	/**
	 * FieldView for Double values, including optionally the state of null or undefined.
	 */
		export class DoubleFieldViewOptions extends BaseFieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(option_MinimumFractionDigits, 1);
				this.init(option_MaximumFractionDigits, 4);
			}
			/**
			The minimum number of fraction digits to use. 
			Defaults to 1.
			*/
			public get MinimumFractionDigits(): number
			{
				return this.get(option_MinimumFractionDigits);
			}
			public set MinimumFractionDigits(value: number)
			{
				this.set(option_MinimumFractionDigits, value);
			}

			/**
			The maximum number of fraction digits to use. 
			Defaults to 4.
			*/
			public get MaximumFractionDigits(): number
			{
				return this.get(option_MaximumFractionDigits);
			}
			public set MaximumFractionDigits(value: number)
			{
				this.set(option_MaximumFractionDigits, value);
			}

		}

		export class DoubleFieldView extends BaseFieldView<number>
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

				element.text(value.toLocaleString(null, 
					{
						style: 'decimal',
						minimumFractionDigits: this.Options.MinimumFractionDigits,
						maximumFractionDigits: this.Options.MaximumFractionDigits
					}));
			}

			public get Options(): DoubleFieldViewOptions
			{
				return <DoubleFieldViewOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return DoubleFieldViewOptions;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, DoubleFieldView, null, null, viewSOC.FieldViewCreator);
	}
}