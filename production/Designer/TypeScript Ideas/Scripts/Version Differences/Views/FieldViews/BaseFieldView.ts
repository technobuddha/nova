namespace VersionDifferences
{
	export namespace FieldViews
	{
		export const option_WhenNullHtml = "whenNullHtml";
		export const option_WhenNullClass = "whenNullClass";

		/**
		 * Options for all BaseFieldView implementations.
		 */
		export class BaseFieldViewOptions extends viewSOC.FieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(viewSOC.option_WrapperElementTag, "span");
				this.init(option_WhenNullHtml, null);
				this.init(option_WhenNullClass, null);
			}

			/**
			When assigned and the value is null or undefined, it is output as raw HTML.
			It can be the empty string. If null or undefined, this feature is not used.
			It defaults to null.
			*/
			public get WhenNullHtml(): string
			{
				return this.get(option_WhenNullHtml);
			}
			public set WhenNullHtml(value: string)
			{
				this.set(option_WhenNullHtml, value);
			}
			/**
			When assigned and outputting WhenNullHtml, it wraps the null html in a span
			tag with this style sheet class.
			*/
			public get WhenNullClass(): string
			{
				return this.get(option_WhenNullClass);
			}
			public set WhenNullClass(value: string)
			{
				this.set(option_WhenNullClass, value);
			}
		}

		/**
		 * Base implementation for FieldViews used by Version Differences.
		 * Provides tools for creating additions and removals.
		 */
		export abstract class BaseFieldView<TModel> extends viewSOC.FieldView<TModel>
		{
			protected createWrapperElement(): JQuery
			{
				return super.createWrapperElement().addClass('BaseFieldView');
			}

			/**
			 * Creates a jquery element that hosts the content, formatted in a way
			 * to indicate it was added.
			 * @param content
			 */
			protected addedContent(content: string|JQuery): JQuery
			{
				return $('<span>').addClass('added').append(content);
			}

			/**
			 * Creates a jquery element that hosts the content, formatted in a way
			 * to indicate it was added.
			 * @param content
			 */
			protected removedContent(content: string|JQuery): JQuery
			{
				return $('<span>').addClass('removed').append(content);
			}

			/**
			 * Supports outputting Null values based on the WhenNull Options.
			 * Returns true if those options generated output
			 * and false if the caller should generate the null output.
			 */
			protected tryWhenNull(element: JQuery): boolean
			{
				let whenNull = this.Options.WhenNullHtml;
				if (!_.isNil(whenNull))
				{
					let whenNullClass = this.Options.WhenNullClass;
					if (whenNullClass)
						element.append($('<span>')).addClass(whenNullClass).html(whenNull);
					else
						element.html(whenNull);
					return true;
				}
				return false;
			}

			public get Options(): BaseFieldViewOptions
			{
				return <BaseFieldViewOptions>super.Options;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, BaseFieldView, viewSOC.Namespace_viewSOC, null, null);
	}
}