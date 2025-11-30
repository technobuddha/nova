namespace VersionDifferences
{
	export namespace FieldViews
	{
		export const option_HtmlEncode = 'htmlEncode';

	/**
	 * FieldView for String values, including optionally the state of null or undefined.

	 */
		export class StringFieldViewOptions extends BaseFieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(option_HtmlEncode, true);
			}

			/**
			Ensure that the output is html encoded when true.
			Defaults to true.
			*/
			public get HtmlEncode(): Boolean
			{
				return this.get(option_HtmlEncode);
			}
			public set HtmlEncode(value: Boolean)
			{
				this.set(option_HtmlEncode, value);
			}
		}

		export class StringFieldView extends BaseFieldView<string>
		{
			/**
			Outputs the string with optional html encoding.
			*/
			protected updateElementWithValue(element: JQuery, value: string)
			{
				if (_.isNil(value))
				{
					if (!this.tryWhenNull(element))
						element.html('&nbsp;');
					return;
				}
				if (this.Options.HtmlEncode)
					element.html(value);
				else
					element.text(value);
			}

			public get Options(): StringFieldViewOptions
			{
				return <StringFieldViewOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return StringFieldViewOptions;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, StringFieldView, null, null, viewSOC.FieldViewCreator);
	}
}