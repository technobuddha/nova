//namespace VersionDifferences
//{
//	export namespace PropertyViews
//	{

///**
//	A PropertyView is associated with BaseDifferenceResult.
//	Subclasses will roughly correspond to field oriented widgets like PromptList and Paragraph.
//*/
//		/**
//		 * Options for all BasePropertyView implementations.
//		 */
//		export class BasePropertyViewOptions extends viewSOC.PropertyViewOptions
//		{
//			constructor(containerView: viewSOC.IOptionsContainer)
//			{
//				super(containerView);
//				this.init(viewSOC.option_WrapperElementTag, "span");
//			}

//		}

//		/**
//		 * Base implementation for PropertyViews used by Version Differences.
//		 */
//		export abstract class BasePropertyView<TModel extends BaseDifferenceResult> extends viewSOC.PropertyView<TModel>
//		{
//			public get Options(): BasePropertyViewOptions
//			{
//				return <BasePropertyViewOptions>super.Options;
//			}
//			protected get OptionsConstructorFunction(): Function
//			{
//				return BasePropertyViewOptions;
//			}

//		}
//		viewSOC.ClassInfo.define(Namespace_PropertyViews, BasePropertyView, viewSOC.Namespace_viewSOC, null, null);
//	}
//}