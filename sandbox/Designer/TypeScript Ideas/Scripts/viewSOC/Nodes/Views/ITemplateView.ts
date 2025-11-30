namespace viewSOC
{

	/**
	 * The type name associated with the ITemplateView interface.
	 */
	export const InterfaceID_ITemplateView = "ITemplateView";

	/**
	Use ITemplateView to define Views that contains other Views, with HTML formatting around them. 
	It does not care about the Model itself. If a parent View has a Model, 
	it must pass it down to child Views that support the model.
	*/
	export interface ITemplateView extends IViewWithChildren, ITemplate
	{
	}
	InterfaceInfo.define(null, InterfaceID_ITemplateView, [InterfaceID_IViewWithChildren, InterfaceID_ITemplate]);


	/**
	 * Implementation of ITemplateView
	 * A view that uses a combination of HTML or jquery and tokens that map to views to build
	 * a view with children.
	 */
	export class TemplateView extends ViewWithChildren implements ITemplateView
	{
		constructor(id?: string, parent?: IView)
		{
			super(id, parent);
			this.Html = null;
		}

		/**
		 * Creates and maintains the token map.
		 * A token map associates the Token Name with an IdentityFactoryResolver.
		 * It is used to get a suitable View from the Factory.
		 */
		protected getTokenMap(): StringDictionary<IdentityFactoryResolver>
		{
			if (!this._tokenMap)
				this._tokenMap = {};
			return this._tokenMap;
		}
		private _tokenMap: StringDictionary<IdentityFactoryResolver>

		/**
		The initial HTML used to generate the view. It contains actual HTML and tokens.
		The token syntax is <span token='token name'></span>. Token names are case sensitive.
		 * When the Html property has a token of {{ElementID}}, it gets replaced by the current ElementID.
		 * Use this in id attributes, like this: <div id='{{ElementID}}_MoreStuff'>
		*/
		public Html: string;

		/**
		Defines a token to associate with the View that replaces the token.
		It takes criteria that will search the IdentityFactory for a right view. 
		*/
		public map(tokenName: string, mapperMatch: IdentityMatch|IdentityMatch[], constructorParameters: IClassCreator)
		{
			this.getTokenMap()[tokenName] = new IdentityFactoryResolver(tokenName, mapperMatch, constructorParameters);
		}

		///**
		//Defines a token to associate with the View that replaces the token.
		//It takes criteria that will search the IdentityFactory for a right view. 
		//The criteria is a TypeInfo to a View. The first view to match the criteria will be matched.
		//*/
		//public mapByViewType(tokenName: string, viewTypeIdentifier: Function, editorCharacteristics?: ViewEditorCharacteristics)
		//{
		//	let all = new AllMatcher([]);
		//	all.MatchList.push(new TypeToCreateMatcher(viewTypeIdentifier));
		//	if (editorCharacteristics != null)
		//		all.MatchList.push(new EnumPropertyMatcher(
		//			MemberResolver.Current.getMemberInfo(InterfaceID_IViewMapper), 'ViewEditorCharacteristics', editorCharacteristics));
		//	this.map(tokenName, new IdentityMatch(null, all));
		//}

		///**
		//Defines a token to associate with the View that replaces the token.
		//It takes criteria that will search the IdentityFactory for a right view. 
		//The criteria is a TypeInfo to a Model. The first view supporting that criteria will be matched.
		//*/
		//public mapByModelType(tokenName: string, modelTypeIdentifier: TypeIdentifier, editorCharacteristics?: ViewEditorCharacteristics)
		//{
		//	let all = new AllMatcher([]);
		//	all.MatchList.push(new ModelTypeInfoMatcher(modelTypeIdentifier));
		//	if (editorCharacteristics != null)
		//		all.MatchList.push(new EnumPropertyMatcher(
		//			MemberResolver.Current.getMemberInfo(InterfaceID_IViewMapper), 'ViewEditorCharacteristics', editorCharacteristics));
		//	this.map(tokenName, new IdentityMatch(null, all));
		//}

		protected createElement(elementID: string): JQuery
		{
			return this.generateFromTemplate(this.createElementWithTokens(elementID));
		}
		/**
		 * Converts the Html and token map into the jquery element. All tokens specified in the html will generate their own view.
		   Those become children of this View.
		 */
		protected generateFromTemplate(template: JQuery): JQuery
		{
			if (template.length > 1)
				template = $('<span>').append(template);
			let fn = _.defaultTo(this.Context.getService(Service_TemplateResolver), TemplateResolver.resolve);

			let elements = fn(this, template, this.getTokenMap(), this.viewCreatedNotification);
			return elements;
		}

		/**
		 * Callback from the TemplateResolver that provides each view it creates.
		 * @param tokenName
		 * @param view
		 */
		protected viewCreatedNotification(tokenName: string, view: IView)
		{
		}

		/**
		 * Creates a jquery element representing the entire template, except that
		 * all tokens have not been replaced. Instead, they are HTML elements with an attribute of
		 * "token" whose value is the token name. These HTML elements will be replaced by the caller with suitable
		 * elements from the views asssociated with their token.
		 * This class uses the Html property to create the initial JQuery element.
		 * Uses the elementID to update the IDs on HTML elements generated.
		 * When the Html property has a token of {{ElementID}}, it gets replaced by the current ElementID.
		 * Use this in id attributes, like this: <div id='{{ElementID}}_MoreStuff'>
		 */
		protected createElementWithTokens(elementID: string): JQuery
		{
			if (this.Html)
			{
				let html = this.Html.replace(/\{\{ElementID\}\}/g, elementID);
				return $(html);
			}
			else
				throw new ConfigurationError('TemplateView.Html property not assigned.');
		}

	}
	ClassInfo.define('viewSOC', TemplateView, null, [InterfaceID_ITemplateView], ViewCreator);
}