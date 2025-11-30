namespace viewSOC
{
/**
 * A template is a predefined HTML pattern where Views can be inserted. Most views implement it.
 */


	/**
	 * The type name associated with the ITemplate interface.
	 */
	export const InterfaceID_ITemplate = "ITemplate";

	/**
	The ITemplate interface describes the tools needed for template development. 
	Use ITemplateView to establish a view using it. 
	The HTML must contain tokens with a specific syntax used to find the right View for replacement.
	*/
	export interface ITemplate
	{
		/**
		The initial HTML used to generate the view. It contains actual HTML and tokens.
		*/
		Html: string;

		/**
		Defines a token to associate with the View that replaces the token.
		It takes criteria that will search the IdentityFactory for a right view. 
		*/
		map(tokenName: string, mapperMatch: IdentityMatch, constructorParameters: IClassCreator);

		///**
		//Defines a token to associate with the View that replaces the token.
		//It takes criteria that will search the IdentityFactory for a right view. 
		//The criteria is a TypeIdentifier to a View. The first view to match the criteria will be matched.
		//*/
		//mapByViewType(tokenName: string, viewTypeIdentifier: TypeIdentifier, editorCharacteristics?: ViewEditorCharacteristics);
		///**
		//Defines a token to associate with the View that replaces the token.
		//It takes criteria that will search the IdentityFactory for a right view. 
		//The criteria is a TypeIdentifier to a Model. The first view supporting that criteria will be matched.
		//*/
		//mapByModelType(tokenName: string, modelTypeIdentifier: TypeIdentifier, editorCharacteristics?: ViewEditorCharacteristics);


	}
	InterfaceInfo.define(null, InterfaceID_ITemplate, null);



}