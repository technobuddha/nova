//namespace VersionDifferences
//{
//	export namespace PropertyViews
//	{

///**
//	A PropertyView is associated with BaseValueHoldingDifferenceResult.
//	It shows up to two values side-by-side.
//	DifferenceType determines what to show.
//	NoChange - only shown Original or Value without formatting
//	Add - only show Revision with addition formatting
//	Remove - only show Original with deletion formatting
//	Change - show Original with deletion formatting followed by Revision with additional formatting.
//		Supports the option ChangeTemplate.
//	Null - show the Null output.
//*/
//		export const option_OrigVsRevChangeTemplate = 'changeTemplate';
//		const initialChangeTemplate = '<span><span token="Original" />&nbsp;<span token="Revision" /></span>';

//		/**
//		 * Options for all OriginalVsRevisionPropertyView implementations.
//		 */
//		export class OriginalVsRevisionPropertyViewOptions extends BasePropertyViewOptions
//		{
//			constructor(containerView: viewSOC.IOptionsContainer)
//			{
//				super(containerView);
//				this.init(option_OrigVsRevChangeTemplate, initialChangeTemplate);
//			}

//			/**
//			Used when DifferenceType = Changed to layout the Original and Revision elements.
//			It expects two tokens: 'Original' and 'Revision'.
//			*/
//			public get ChangeTemplate(): string
//			{
//				return this.get(option_OrigVsRevChangeTemplate);
//			}
//			public set ChangeTemplate(value: string)
//			{
//				this.set(option_OrigVsRevChangeTemplate, value);
//			}


//		}

//		/**
//		 * Base implementation for PropertyViews used by Version Differences.
//		 * TModel - is the DifferenceResult object
//		 * TChildModel - is the model of the data it represents, like string or number.
//		 */
//		export abstract class OriginalVsRevisionPropertyView<TChildModel, TModel extends BaseValueHoldingDifferenceResult<TChildModel>> extends BasePropertyView<TModel>
//		{
//			public get Options(): OriginalVsRevisionPropertyViewOptions
//			{
//				return <OriginalVsRevisionPropertyViewOptions>super.Options;
//			}
//			protected get OptionsConstructorFunction(): Function
//			{
//				return OriginalVsRevisionPropertyViewOptions;
//			}

//			//protected createElementWithTokens(elementID: string): JQuery
//			//{
//			//	// switch (
//			//}

//		}
//		viewSOC.ClassInfo.define(Namespace_PropertyViews, OriginalVsRevisionPropertyView, null, null, null);
//	}
//}