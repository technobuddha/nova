//namespace VersionDifferences
//{
//	export namespace FieldViews
//	{
//	/**
//	 * FieldView for String represented by a series of parts that describe
//	   additions, deletions, and unchanged parts, including optionally the state of null or undefined.
//		Supports the FreeFormStringDifferenceResults class where the data type
//		is an array of StringPart objects.
//		All strings are assumed to be html encoded already, and represented as is.
//	 */
//		export class FreeFormStringFieldViewOptions extends BaseFieldViewOptions
//		{
//			constructor(containerView: viewSOC.IOptionsContainer)
//			{
//				super(containerView);
//			}
//		}

//		export class FreeFormStringFieldView extends BaseFieldView<Array<StringPart>>
//		{
//			/**
//			Outputs the string with optional html encoding.
//			*/
//			protected updateElementWithValue(element: JQuery, value: Array<StringPart>)
//			{
//				if (_.isNil(value) || value.length)
//				{
//					if (!this.tryWhenNull(element))
//						element.html('&nbsp;');
//					return;
//				}
//				for (let i = 0; i < value.length; i++)
//				{
//					let text = value[i].Text;
//					switch (value[i].Action)
//					{
//						case 'add':
//							element.append(this.addedContent(text));
//							break;
//						case 'del':
//							element.append(this.removedContent(text));
//							break;
//						case 'nc':
//							element.text(text);
//							break;
//					}
//				}
//			}

//			public get Options(): FreeFormStringFieldViewOptions
//			{
//				return <FreeFormStringFieldViewOptions>super.Options;
//			}

//			protected get OptionsConstructorFunction(): Function
//			{
//				return FreeFormStringFieldViewOptions;
//			}

//		}
//		viewSOC.ClassInfo.define(Namespace_FieldViews, StringFieldView, null, null, viewSOC.FieldViewCreator);
//	}
//}