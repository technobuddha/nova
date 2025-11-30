namespace VersionDifferences
{
	export namespace FieldViews
	{
	/**
	 * FieldView for an array Strings.
		All strings are assumed to be html encoded already, and represented as is.
		Formatting is one of these styles as determined by the style option:
		* HTML ul tag with li tags containing the items. Uses the wrapperElementClass for styling.
		* Paragraph style, where each item is separated by text from the Separator option.
		* The last pair of values is separated by text from LastSeparator.
	 */
		export const option_ListOfStringsStyle = 'style';
		export const option_ListOfStringsSeparator = 'separator';
		export const option_ListOfStringsLastSeparator = 'lastSeparator';

		export enum ListOfStringsStyle
		{
			List,
			Paragraph
		}
	/**
	 * FieldView for ListOfStrings values, including optionally the state of null or undefined.
	 */
		export class ListOfStringsFieldViewOptions extends BaseFieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(option_ListOfStringsStyle, ListOfStringsStyle.List);
				this.init(option_ListOfStringsSeparator, '; ');
				this.init(option_ListOfStringsLastSeparator, '; ');
			}
			/**
			Determines the way the HTML is generated, either list or paragraph style.
			When list style, it also sets the WrapperElementTag to 'ul'.
			When paragraph style, it sets the WrapperElementTag to 'span'.
			Defaults to List.
			*/
			public get Style(): ListOfStringsStyle
			{
				return this.get(option_ListOfStringsStyle);
			}
			public set Style(value: ListOfStringsStyle)
			{
				this.set(option_ListOfStringsStyle, value);
				this.set(viewSOC.option_WrapperElementTag, value === ListOfStringsStyle.Paragraph ? 'span' : 'ul');
			}

			/**
			When the style is paragraph, this HTML is inserted between each item,
			except the last.
			It defaults to "; ".
			*/
			public get Separator(): string
			{
				return this.get(option_ListOfStringsSeparator);
			}
			public set Separator(value: string)
			{
				this.set(option_ListOfStringsSeparator, value);
			}

			/**
			When the style is paragraph, this HTML is inserted between the last two items.
			It defaults to "; ".
			*/
			public get LastSeparator(): string
			{
				return this.get(option_ListOfStringsLastSeparator);
			}
			public set LastSeparator(value: string)
			{
				this.set(option_ListOfStringsLastSeparator, value);
			}

		}

		export class ListOfStringsFieldView extends BaseFieldView<Array<string>>
		{
			/**
			Outputs the array based on the Style option.
			*/
			protected updateElementWithValue(element: JQuery, value: Array<string>)
			{
				if (_.isNil(value) || value.length)
				{
					if (!this.tryWhenNull(element))
						element.html('&nbsp;');
					return;
				}
				switch (this.Options.Style)
				{
					case ListOfStringsStyle.List:
						this.updateElementAsList(element, value);
						break;
					case ListOfStringsStyle.Paragraph:
						this.updateElementAsParagraph(element, value);
						break;
				}
			}

			protected updateElementAsList(element: JQuery, value: Array<string>)
			{
			// assumes the element has been set to a 'ul' tag.
				for (let i = 0; i < value.length; i++)
				{
					element.append($('<li>').text(value[i]));
				}
			}

			protected updateElementAsParagraph(element: JQuery, value: Array<string>)
			{
			// assumes the element has been set to a 'span' tag.
				for (let i = 0; i < value.length; i++)
				{
					element.text(value[i]);
					if (i < value.length - 2)
						element.html(this.Options.Separator);
					else if (i === value.length - 2)
						element.html(this.Options.LastSeparator);
				}
			}

			public get Options(): ListOfStringsFieldViewOptions
			{
				return <ListOfStringsFieldViewOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return ListOfStringsFieldViewOptions;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, StringFieldView, null, null, viewSOC.FieldViewCreator);
	}
}