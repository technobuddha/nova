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
	export namespace TemplateViewTests
	{
		//export class MockView extends viewSOC.View
		//{
		//	public createElement(elementID: string): JQuery
		//	{
		//		let element = $('<span>').attr('id', elementID).addClass('replacement');
		//		return element;
		//	}
		//}
		//viewSOC.ClassInfo.define("Tests.TemplateViewTests", MockView, "viewSOC", null, viewSOC.ViewCreator);

		//export class TemplateResolverTestsModel
		//{
		//	public Key: String;
		//}
		//viewSOC.ClassInfo.define("Tests.TemplateViewTests", TemplateResolverTestsModel, null, null, viewSOC.NotITypeParameterlessCreator);
		//viewSOC.PropertyInfo.define(TemplateResolverTestsModel, "Key", String);

		///**
		// * The view to use at the top, with viewContext setup.
		// */
		//export class RootView extends viewSOC.ViewWithChildren
		//{
		//	constructor(viewContext: viewSOC.IViewContext<viewSOC.IView>)
		//	{
		//		super(null, null, viewContext);
		//	}
		//	public createElement(elementID: string): JQuery
		//	{
		//		let element = $('<span>').attr('id', elementID).addClass('replacement');
		//		return element;
		//	}

		//}

		//export class RootViewCreator extends viewSOC.ViewCreator
		//{
		//	public ViewContext: viewSOC.IViewContext<viewSOC.IView>;
		//	protected instanceCreator(constructorFunction: Function): viewSOC.IType
		//	{
		//		return new (<any>constructorFunction)(this.ViewContext);
		//	}
		//}

		//function createParentView() : viewSOC.IViewWithChildren
		//{
		//	let context = new viewSOC.ViewContext<viewSOC.IView>(null);
		//	context.Factories.push(getTemplateViewFactory());
		//	let counter = 0;
		//	context.addService(viewSOC.Service_ElementIDGenerator, function(v, idprefix)
		//	{
		//		counter++;
		//		return idprefix + "AUTOGENID" + counter.toString();
		//	});
		//	let parent = new RootView(context);
		//	return parent;
		//}

		export function getTemplateViewFactory() : viewSOC.IdentityFactory<viewSOC.IView>
		{
			let factory = new viewSOC.IdentityFactory<viewSOC.IView>();
			let mapToken1 = new viewSOC.ViewMapper(Mocks.MockViews.MockView, null, token1ID, null);
			factory.map(mapToken1);
			let mapToken2 = new viewSOC.ViewMapper(Mocks.MockViews.MockView, null, token2ID, ["Category2"]);
			factory.map(mapToken2);

			let mapToken3 = new viewSOC.ViewMapper(Mocks.MockViews.MockView, Mocks.MockViews.TemplateResolverTestsModel, tokenWithModelID, null);
			factory.map(mapToken3);
			let mapToken4 = new viewSOC.ViewMapper(Mocks.MockViews.MockView, Mocks.MockViews.TemplateResolverTestsModel, tokenNotEditableID, null, viewSOC.ViewEditorCharacteristics.None);
			factory.map(mapToken4);
			let mapToken5 = new viewSOC.ViewMapper(Mocks.MockViews.MockView, Mocks.MockViews.TemplateResolverTestsModel, tokenEditableID, null, viewSOC.ViewEditorCharacteristics.Always);
			factory.map(mapToken5);
			let mapToken6 = new viewSOC.ViewMapper(Mocks.MockViews.MockView, Mocks.MockViews.TemplateResolverTestsModel, tokenChangableID, null, viewSOC.ViewEditorCharacteristics.Changable);
			factory.map(mapToken6);

			return factory;
		}

		const token1 = "TOKEN1";
		const token2 = "T.OKEN 2";
		const cleanedToken2 = "T_OKEN2";
		const tokenWithModel = "TokenWithModel";
		const token1ID = "Token1ID";
		const token2ID = "Token2ID";
		const tokenWithModelID = "TokenWithModelID";
		const tokenNotEditableID = "TokenNotEditableID";
		const tokenEditableID = "TokenEditableID";
		const tokenChangableID = "TokenChangableID";
	

		export class TestCases extends tsUnit.TestClassExtended 
		{
			public constructor_NullParent()
			{
				let testItem: viewSOC.ITemplateView = null;
				this.doesNotThrow(()=> testItem = new viewSOC.TemplateView("ID", null));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.areIdentical('id', testItem.ElementID);
				this.isNull(testItem.Html);
				this.areIdentical("ID", testItem.ID);
				this.isNull(testItem.Parent);
				this.isNotNull(testItem.Views);
			}

	//		public constructor_NullParameters_Error()
	//		{
	//			let testItem: viewSOC.ITemplateView = null;
	//			this.throws(()=> testItem = new viewSOC.TemplateView(null, null));	// expects ID or parent
	//		}

			public constructor_NullID()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem: viewSOC.ITemplateView = null;
				this.doesNotThrow(()=> testItem = new viewSOC.TemplateView(null, parent));
				this.isNotNull(testItem.Context);
				this.isNull(testItem.Element);
				this.isNotNull(testItem.ElementID);
				this.isTrue(testItem.ElementID.indexOf("AUTOGENID") > -1);
				this.isNull(testItem.Html);
				this.isNull(testItem.ID);
				this.areIdentical(parent, testItem.Parent);
				this.isNotNull(testItem.Views);
			}

			public createWithNullHtml_Error()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				this.throws(()=> testItem.create());
			}

			public createWithoutTokens()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = "<div>hi</div>";
				let resultElement = testItem.create();
				this.isNotNull(resultElement);
				this.areIdentical(1, resultElement.length);
				this.areIdentical("<div>hi</div>", resultElement[0].outerHTML);
			}


			public token1()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';

				testItem.map(token1, new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token1ID)), Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				parent.Context.IDPrefix = "PREFIX";
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token1ID)), Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
				this.isNotNull(resultElement);
				this.areIdentical(1, resultElement.length);
				this.areIdentical(0, resultElement.find('[token]').length);
				let tokenReplacement = resultElement.children('.replacement');
				this.areIdentical(1, tokenReplacement.length);
				this.areIdentical("SPAN", tokenReplacement[0].nodeName);
				this.areIdentical('before', tokenReplacement[0].previousSibling.nodeValue);
				this.areIdentical('after', tokenReplacement[0].nextSibling.nodeValue);
				this.areIdentical('PREFIX_token1', tokenReplacement[0].id);
			}

			public token2_ByCategory()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token2 + '">replace me</span>after</div>';
				testItem.map(token2, new viewSOC.IdentityMatch(null, new viewSOC.CategoriesMatcher("Category2")), Mocks.MockViews.createRootViewCreator(token2));
				let resultElement = testItem.create();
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
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + tokenWithModel + '">replace me</span>after</div>';
				testItem.map(tokenWithModel, new viewSOC.IdentityMatch(null, 
					new viewSOC.ModelTypeInfoMatcher(Mocks.MockViews.TemplateResolverTestsModel)), 
					Mocks.MockViews.createRootViewCreator(tokenWithModel));
				let resultElement = testItem.create();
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
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >beforeToken1<span token="' + token1 + '">replace me</span>beforeToken2<span token="' + token2 + '">replace me</span>beforeTokenWithModel<span token="' + tokenWithModel + '">replace me</span>after</div>';
				testItem.map(token1, new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token1ID)), Mocks.MockViews.createRootViewCreator(token1));
				testItem.map(token2, new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token2ID)), Mocks.MockViews.createRootViewCreator(token2));
				testItem.map(tokenWithModel, new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(tokenWithModelID)), Mocks.MockViews.createRootViewCreator(tokenWithModel));
				let resultElement = testItem.create();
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

			public mapByViewType()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, new viewSOC.IdentityMatch(null, new viewSOC.TypeToCreateMatcher(Mocks.MockViews.MockView)), Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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

			public mapByModelType()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, new viewSOC.IdentityMatch(null, new viewSOC.ModelTypeInfoMatcher(Mocks.MockViews.TemplateResolverTestsModel)), Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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

			public mapByModelType_NotEditable()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
//				testItem.mapByModelType(token1, TemplateResolverTestsModel, viewSOC.ViewEditorCharacteristics.None);
				testItem.map(token1, 
					new viewSOC.IdentityMatch(null, 
						new viewSOC.AllMatcher([
							new viewSOC.ModelTypeInfoMatcher(Mocks.MockViews.TemplateResolverTestsModel), 
							new viewSOC.ViewEditorCharacteristicsMatcher(viewSOC.ViewEditorCharacteristics.None), 
						])),
					Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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

			public mapByModelType_Editable()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, 
					new viewSOC.IdentityMatch(null, 
						new viewSOC.AllMatcher([
							new viewSOC.ModelTypeInfoMatcher(Mocks.MockViews.TemplateResolverTestsModel), 
							new viewSOC.ViewEditorCharacteristicsMatcher(viewSOC.ViewEditorCharacteristics.Always), 
						])),
					Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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

			public mapByModelType_Changable()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, 
					new viewSOC.IdentityMatch(null, 
						new viewSOC.AllMatcher([
							new viewSOC.ModelTypeInfoMatcher(Mocks.MockViews.TemplateResolverTestsModel), 
							new viewSOC.ViewEditorCharacteristicsMatcher(viewSOC.ViewEditorCharacteristics.Changable), 
						])),
					Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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


			public mapByViewType_NotEditable()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
//				testItem.mapByViewType(token1, MockView, viewSOC.ViewEditorCharacteristics.None);
				testItem.map(token1, 
					new viewSOC.IdentityMatch(null, 
						new viewSOC.AllMatcher([
							new viewSOC.TypeToCreateMatcher(Mocks.MockViews.MockView), 
							new viewSOC.ViewEditorCharacteristicsMatcher(viewSOC.ViewEditorCharacteristics.None), 
						])),
					Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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

			public mapByViewType_Editable()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, 
					new viewSOC.IdentityMatch(null, 
						new viewSOC.AllMatcher([
							new viewSOC.TypeToCreateMatcher(Mocks.MockViews.MockView), 
							new viewSOC.ViewEditorCharacteristicsMatcher(viewSOC.ViewEditorCharacteristics.Always), 
						])),
					Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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

			public mapByViewType_Changable()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="Outer" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, 
					new viewSOC.IdentityMatch(null, 
						new viewSOC.AllMatcher([
							new viewSOC.TypeToCreateMatcher(Mocks.MockViews.MockView), 
							new viewSOC.ViewEditorCharacteristicsMatcher(viewSOC.ViewEditorCharacteristics.Changable), 
						])),
					Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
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


			public ReplaceElementIDToken()
			{
				let parent = Mocks.MockViews.createParentView(getTemplateViewFactory());
				let testItem = new viewSOC.TemplateView(null, parent);
				testItem.Html = '<div id="{{ElementID}}" class="xyz" >before<span token="' + token1 + '">replace me</span>after</div>';
				testItem.map(token1, new viewSOC.IdentityMatch(null, new viewSOC.IDMatcher(token1ID)), Mocks.MockViews.createRootViewCreator(token1));
				let resultElement = testItem.create();
				this.isNotNull(resultElement);
				this.areIdentical(1, resultElement.length);
				this.isTrue(resultElement[0].id.indexOf("AUTOGEN") > -1);
			}

		}
	}
}