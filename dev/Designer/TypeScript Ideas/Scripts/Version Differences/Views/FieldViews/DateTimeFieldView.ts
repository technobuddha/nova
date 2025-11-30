namespace VersionDifferences
{
	export namespace FieldViews
	{
	/**
	 * FieldView for Date object values, including optionally the state of null or undefined.
	 */

		export const option_DateTimeFormatMask = 'formatMask';
		export const option_DateTimeUtc = 'utc';

		export class DateTimeFieldViewOptions extends BaseFieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(option_DateTimeFormatMask, 'shortDateTime');
				this.init(option_DateTimeUtc, false);
			}

			/**
			Formatting is based on Technobuddha's Date.format function. 
			It takes a mask string. This must be a valid value for that function.
			Defaults to 'shortDateTime'.
			*/
			public get FormatMask(): string
			{
				return this.get(option_DateTimeFormatMask);
			}
			public set FormatMask(value: string)
			{
				this.set(option_DateTimeFormatMask, value);
			}

			/**
			When true, use the UTC version of the Date object.
			Defaults to false.
			*/
			public get Utc(): boolean
			{
				return this.get(option_DateTimeUtc);
			}
			public set Utc(value: boolean)
			{
				this.set(option_DateTimeUtc, value);
			}
		}

		export class DateTimeFieldView extends BaseFieldView<Date>
		{
			/**
			Formats the part of the date based on option.Parts.
			*/
			protected updateElementWithValue(element: JQuery, value: Date)
			{
				if (_.isNil(value))
				{
					if (!this.tryWhenNull(element))
						element.html('&nbsp;');
					return;
				}
				element.text(value.format(this.Options.FormatMask, this.Options.Utc));
			}

			public get Options(): DateTimeFieldViewOptions
			{
				return <DateTimeFieldViewOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return DateTimeFieldViewOptions;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, DateTimeFieldView, null, null, viewSOC.FieldViewCreator);
	}
}