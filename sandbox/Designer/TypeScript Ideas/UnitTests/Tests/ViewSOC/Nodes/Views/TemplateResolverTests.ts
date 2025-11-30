/// <reference path="../../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/IView.ts" />
/// <reference path="../../../../../Scripts/ViewSOC/Nodes/Views/TemplateResolver.ts" />
/// <reference path="../../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../../tsUnit/tsUnitExtensions.ts" />

namespace Tests
{
	export namespace TemplateResolverTests
	{
		//export class MockView extends viewSOC.View
		//{
		//	public createElement(elementID: string): JQuery
		//	{
		//		let element = $('<span>').attr('id', elementID).addClass('replacement');
		//		return element;
		//	}
		//}
		//viewSOC.ClassInfo.define("Tests.TemplateResolverTests", MockView, "viewSOC", null, viewSOC.ViewCreator);

		//export class TemplateResolverTestsModel
		//{
		//	public Key: String;
		//}
		//viewSOC.ClassInfo.define("Tests.TemplateResolverTests", TemplateResolverTestsModel, null, null, viewSOC.NotITypeParameterlessCreator);
		//viewSOC.PropertyInfo.define(TemplateResolverTestsModel, "Key", String);

		const token1 = "TOKEN1";
		const token2 = "T.OKEN 2";
		const cleanedToken2 = "T_OKEN2";
		const tokenWithModel = "TokenWithModel";
		const token1ID = "Token1ID";
		const token2ID = "Token2ID";
		const tokenWithModelID = "TokenWithModelID";

		export function getTemplateResolverFactory() : viewSOC.IdentityFactory<viewSOC.IView>
		{
			let factory = new viewSOC.IdentityFactory<viewSOC.IView>();
			let mapToken1 = new viewSOC.IdentityMapper<viewSOC.IView>(Mocks.MockViews.MockView, null, token1ID, null);
			factory.map(mapToken1);
			let mapToken2 = new viewSOC.IdentityMapper<viewSOC.IView>(Mocks.MockViews.MockView, null, token2ID, ["Category2"]);
			factory.map(mapToken2);

			let mapToken3 = new viewSOC.IdentityMapper<viewSOC.IView>(Mocks.MockViews.MockView, Mocks.MockViews.TemplateResolverTestsModel, tokenWithModelID, null);
			factory.map(mapToken3);


			return factory;
		}

		function createTemplateView() : viewSOC.TemplateView
		{
			let counter = 0;
			let parent = new viewSOC.TemplateView("PARENTID", null);
			parent.Context.Factories.push(getTemplateResolverFactory());
			Mocks.MockViews.addAutoGenerateIDService(parent.Context);
			return parent;
		}

		function createViewCreator(id: string): viewSOC.IClassCreator
		{
			let classCreator = new viewSOC.ViewCreator(null);
			classCreator.Id = id;
			return classCreator;
		}

		export class TestCases extends tsUnit.TestClassExtended 
		{
			public noTokens()
			{
				let elementWithTokens = $();
				let parent = createTemplateView();
				let tokenMap: StringDictionary<viewSOC.IdentityFactoryResolver> = {};
				let resultElement = viewSOC.TemplateResolver.resolve(parent, elementWithTokens, tokenMap, null);
				this.isNotNull(resultElement);
				this.areIdentical(0, resultElement.length);
			}

			public token1()
			{
				let elementWithTokens = $('<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>');
				let parent = createTemplateView();
				let tokenMap: StringDictionary<viewSOC.IdentityFactoryResolver> = {};
				tokenMap[token1] = new viewSOC.IdentityFactoryResolver(
					token1,
					new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token1ID)),
					createViewCreator(token1));
				let resultElement = viewSOC.TemplateResolver.resolve(parent, elementWithTokens, tokenMap, null);
				this.isNotNull(resultElement);
				this.areIdentical(1, resultElement.length);
				this.areIdentical(0, resultElement.find('[token]').length);
				let tokenReplacement = resultElement.children('.replacement');
				this.areIdentical(1, tokenReplacement.length);
				this.areIdentical("SPAN", tokenReplacement[0].nodeName);
				this.areIdentical('before', tokenReplacement[0].previousSibling.nodeValue);
				this.areIdentical('after', tokenReplacement[0].nextSibling.nodeValue);
				this.areIdentical('token1', tokenReplacement[0].id);
			}

			public token1_IDPrefixSupplied()
			{
				let elementWithTokens = $('<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>');
				let parent = createTemplateView();
				parent.Context.IDPrefix = "PREFIX";
				let tokenMap: StringDictionary<viewSOC.IdentityFactoryResolver> = {};
				tokenMap[token1] = new viewSOC.IdentityFactoryResolver(
					token1,
					new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token1ID)),
					createViewCreator(token1));
				let resultElement = viewSOC.TemplateResolver.resolve(parent, elementWithTokens, tokenMap, null);
				let tokenReplacement = resultElement.children('.replacement');
				this.areIdentical('PREFIX_token1', tokenReplacement[0].id);
			}

			public token2_ByCategory()
			{
				let elementWithTokens = $('<div id="Outer" class="xyz" >before<span token="' + token2 + '">replace me</span>after</div>');
				let parent = createTemplateView();
				let tokenMap: StringDictionary<viewSOC.IdentityFactoryResolver> = {};
				tokenMap[token2] = new viewSOC.IdentityFactoryResolver(
					token2,
					new viewSOC.IdentityMatch(null, new viewSOC.CategoriesMatcher("Category2")),
					createViewCreator(token2));

				let resultElement = viewSOC.TemplateResolver.resolve(parent, elementWithTokens, tokenMap, null);
				this.isNotNull(resultElement);
				this.areIdentical(1, resultElement.length);
				this.areIdentical(0, resultElement.find('[token]').length);
				let tokenReplacement = resultElement.children('.replacement');
				this.areIdentical(1, tokenReplacement.length);
				this.areIdentical("SPAN", tokenReplacement[0].nodeName);
				this.areIdentical('before', tokenReplacement[0].previousSibling.nodeValue);
				this.areIdentical('after', tokenReplacement[0].nextSibling.nodeValue);
				this.areIdentical(cleanedToken2.toLowerCase(), tokenReplacement[0].id);
			}

			public tokenWithModel_ByModel()
			{
				let elementWithTokens = $('<div id="Outer" class="xyz" >before<span token="' + tokenWithModel + '">replace me</span>after</div>');
				let parent = createTemplateView();
				let tokenMap: StringDictionary<viewSOC.IdentityFactoryResolver> = {};
				tokenMap[tokenWithModel] = new viewSOC.IdentityFactoryResolver(
					tokenWithModel,
					new viewSOC.IdentityMatch(null, new viewSOC.ModelTypeInfoMatcher(Mocks.MockViews.TemplateResolverTestsModel)),
					createViewCreator(tokenWithModel));
				let resultElement = viewSOC.TemplateResolver.resolve(parent, elementWithTokens, tokenMap, null);
				this.isNotNull(resultElement);
				this.areIdentical(1, resultElement.length);
				this.areIdentical(0, resultElement.find('[token]').length);
				let tokenReplacement = resultElement.children('.replacement');
				this.areIdentical(1, tokenReplacement.length);
				this.areIdentical("SPAN", tokenReplacement[0].nodeName);
				this.areIdentical('before', tokenReplacement[0].previousSibling.nodeValue);
				this.areIdentical('after', tokenReplacement[0].nextSibling.nodeValue);
				this.areIdentical(tokenWithModel.toLowerCase(), tokenReplacement[0].id);
			}

			public AllTokens()
			{
				let elementWithTokens = $('<div id="Outer" class="xyz" >beforeToken1<span token="' + token1 + '">replace me</span>beforeToken2<span token="' + token2 + '">replace me</span>beforeTokenWithModel<span token="' + tokenWithModel + '">replace me</span>after</div>');
				let parent = createTemplateView();
				let tokenMap: StringDictionary<viewSOC.IdentityFactoryResolver> = {};
				tokenMap[token1] = new viewSOC.IdentityFactoryResolver(
					token1,
					new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token1ID)),
					createViewCreator(token1));
				tokenMap[token2] = new viewSOC.IdentityFactoryResolver(
					token2,
					new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token2ID)),
					createViewCreator(token2));
				tokenMap[tokenWithModel] = new viewSOC.IdentityFactoryResolver(
					tokenWithModel,
					new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(tokenWithModelID)),
					createViewCreator(tokenWithModel));


				let resultElement = viewSOC.TemplateResolver.resolve(parent, elementWithTokens, tokenMap, null);
				this.isNotNull(resultElement);
				this.areIdentical(1, resultElement.length);
				this.areIdentical(0, resultElement.find('[token]').length);
				let tokenReplacement = resultElement.children('.replacement');
				this.areIdentical(3, tokenReplacement.length);
				this.areIdentical("SPAN", tokenReplacement[0].nodeName);
				this.areIdentical('beforeToken1', tokenReplacement[0].previousSibling.nodeValue);
				this.areIdentical(token1.toLowerCase(), tokenReplacement[0].id);
				this.areIdentical("SPAN", tokenReplacement[1].nodeName);
				this.areIdentical('beforeToken2', tokenReplacement[1].previousSibling.nodeValue);
				this.areIdentical(cleanedToken2.toLowerCase(), tokenReplacement[1].id);
				this.areIdentical("SPAN", tokenReplacement[2].nodeName);
				this.areIdentical('beforeTokenWithModel', tokenReplacement[2].previousSibling.nodeValue);
				this.areIdentical(tokenWithModel.toLowerCase(), tokenReplacement[2].id);
				this.areIdentical('after', tokenReplacement[2].nextSibling.nodeValue);
			}
		}

	}
}