namespace VersionDifferences
{
	export namespace FieldViews
	{
	/**
	 * FieldView for boolean values, including optionally the state of null or undefined.
	 * The appearance is entirely controlled by style sheets applied to the containing element.
     * If there is text to show, use the 'content' style in the class.
	 * The wrapperElement element gets a class name from the WrapperElementClass option.
	 * It must specify three child classes with fixed names of "true", "false", and "other".
	 * For example:
			.TrueFalse
			{
			   &.true
			   {
			      content: 'true'
			   }
			   &.false
			   {
			      content: 'false'
			   }
			   &.other
			   {
			      content: 'other'
			   }
			}

	 */
		export class BooleanFieldViewOptions extends BaseFieldViewOptions
		{
			constructor(containerView: viewSOC.IOptionsContainer)
			{
				super(containerView);
				this.init(viewSOC.option_WrapperElementClass, "TrueFalse");
			}

		}

		export class BooleanFieldView extends BaseFieldView<boolean>
		{
			/**
			Adds one of these styles to the wrapper element: 'true', 'false', 'other'.
			The element will now have two styles, WrapperElementClass and this one.
			*/
			protected updateElementWithValue(element: JQuery, value: boolean)
			{
				let innerClass = 'other';
				if (!_.isNil(value))
					innerClass = value ? 'true' : 'false';
				element.removeClass('true false other').addClass(innerClass);
			}

			public get Options(): BooleanFieldViewOptions
			{
				return <BooleanFieldViewOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return BooleanFieldViewOptions;
			}

		}
		viewSOC.ClassInfo.define(Namespace_FieldViews, BooleanFieldView, null, null, viewSOC.FieldViewCreator);
	}
}