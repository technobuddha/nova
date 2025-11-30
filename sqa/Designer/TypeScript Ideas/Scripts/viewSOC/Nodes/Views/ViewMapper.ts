/// <reference path="../../Declarations.ts" />
/// <reference path="../../IType.ts" />
/// <reference path="../../IIdentity.ts" />
/// <reference path="../../TypeManager.ts" />


namespace viewSOC
{
	/**
	Used to associate characteristics about if the view supports editing
	with ViewMatch and ViewMapper.
	*/
	export enum ViewEditorCharacteristics
	{
		NotSpecified,
		None,
		Always,
		Changable
	}

	/**
	 * The type name associated with the IViewMapper interface.
	 */
	export const InterfaceID_IViewMapper = "IViewMapper";

	/**
	IdentityFactory for views maintains objects with this interface.
	Each describes a case that the factory uses to create an IView based class.
	*/
	export interface IViewMapper extends IIdentityMapper<IView>
	{
		/**
			Determines if the view supports editing.
		*/
		ViewEditorCharacteristics: ViewEditorCharacteristics;
	}
	InterfaceInfo.define(null, InterfaceID_IViewMapper, [InterfaceID_IIdentityMapper_Of_T]);

	/**
	 * Implementation of IViewMapper.
	 */
	export class ViewMapper extends IdentityMapper<IView> implements IViewMapper
	{
		constructor(typeToCreate: Function, modelType?: Function|TypeInfo, id?: string, categories?: Array<string>,
			editorCharacteristics?: ViewEditorCharacteristics)
		{
			super(typeToCreate, modelType, id, categories);
			
			this.ViewEditorCharacteristics = _.defaultTo(editorCharacteristics, ViewEditorCharacteristics.NotSpecified);
		}

		/**
			Determines if the view supports editing.
		*/
		public ViewEditorCharacteristics: ViewEditorCharacteristics;

	}
	export class ViewMapperCreator extends IdentityMapperCreator
	{
		public ViewEditorCharacteristics: ViewEditorCharacteristics;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.TypeToCreate, this.ModelTypeInfo, this.Id, this.Categories, this.ViewEditorCharacteristics);
		}
	}

	ClassInfo.define('viewSOC', ViewMapper, null, [InterfaceID_IViewMapper], ViewMapperCreator);

	/**
	 * Matcher for the ViewMapper.ViewEditorCharacteristics property.
	 */
	export class ViewEditorCharacteristicsMatcher extends EnumPropertyMatcher
	{
		public constructor (matchTo: number)
		{
			super(ViewMapper, "ViewEditorCharacteristics", matchTo);
		}
	}


}