namespace viewSOC
{
	/**
	Callback function from TemplateResolver to notify the caller of each view it creates.
	*/
	export declare type ViewCreatedNotificationHandler = (tokenName: string, view: IView) => void;

	/**
	Function pattern for the TemplateResolver service.
	*/
	export declare type TemplateResolverFunction = 
		(view: IViewWithChildren, elementsWithTokens: JQuery, tokenMap: StringDictionary<IdentityFactoryResolver>,
			notification: ViewCreatedNotificationHandler) => JQuery;


	/**
	 * Utility used by ITemplateView implementations to replace jquery elements representing
	 * tokens with elements generate by the views associated with those tokens.
	 * Expects a jquery element array where any token has the attribute 'token' and its value is the token name.
	 * These elements are replaced.
	 * The resolve function is compatible with the "TemplateResolverFunction" declaration.
	 * ViewContext can supply alternatives using the service "TemplateResolver".
	 */
	export class TemplateResolver
	{
		/**
		 * Resolves the elements associated with the attribute 'token' by using their token name 
		 * to find a matching view in the ViewFactory. That view generates a jquery element which replaces
		 * the original element.
		 * @param view
		 * @param elementsWithTokens
		 * @param tokenMap - The token map mapping token name to IdentityMatches.
		 * @returns The resulting jquery.
		 */
		public static resolve(view: IViewWithChildren, elementsWithTokens: JQuery, tokenMap: StringDictionary<IdentityFactoryResolver>,
			notification: ViewCreatedNotificationHandler) : JQuery
		{
			if (elementsWithTokens.length == 1 && elementsWithTokens.attr('token'))
				elementsWithTokens = $('<span>').append(elementsWithTokens);
			let tokensFound = elementsWithTokens.find('[token]');
			tokensFound.each((index: number, tokenElement: Element) =>
			{
				let tokenJQuery = $(tokenElement);
				let tokenName = <string>tokenJQuery.attr('token');
				if (tokenName)
				{
					let viewResolver = tokenMap[tokenName];
					if (!_.isNil(viewResolver))
					{

						let mapper = view.Context.getMapper(viewResolver.MapperMatch);
						if (!mapper)
							throw new ConfigurationError(`The token named ${tokenName} uses an IdentityMatch that does not match to any View.`);
						viewResolver.ConstructorParameters['Parent'] = view;
						let childView = viewResolver.create(mapper);
//						view.Views.add(childView);
						if (notification)
							notification.call(view, tokenName, childView);
						let childJQuery = childView.create();
						tokenJQuery.replaceWith(childJQuery);
					}
					else
						throw new ConfigurationError(`The token named ${tokenName} is not registered in the TemplateView.`);
				}
			});
			return elementsWithTokens;
		}
	}
}