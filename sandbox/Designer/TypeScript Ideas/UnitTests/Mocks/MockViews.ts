/// <reference path="../../Scripts/ViewSOC/IMemberResolver.ts" />
/// <reference path="../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../Scripts/ViewSOC/Nodes/INode.ts" />
/// <reference path="../../Scripts/ViewSOC/Nodes/Views/IView.ts" />
/// <reference path="../../Scripts/ViewSOC/Nodes/Views/ViewWithChildren.ts" />

namespace Mocks
{
	export namespace MockViews
	{
		const localNamespace = "Mocks.MockViews";
		export class MockView extends viewSOC.View
		{
			public createElement(elementID: string): JQuery
			{
				let element = $('<span>').attr('id', elementID).addClass('replacement');
				return element;
			}
		}
		viewSOC.ClassInfo.define(localNamespace, MockView, "viewSOC", null, viewSOC.ViewCreator);

		export class TemplateResolverTestsModel
		{
			public Key: String;
		}
		viewSOC.ClassInfo.define(localNamespace, TemplateResolverTestsModel, null, null, viewSOC.NotITypeParameterlessCreator);
		viewSOC.PropertyInfo.define(TemplateResolverTestsModel, "Key", String);

		/**
		 * The view to use at the top, with viewContext setup.
		 */
		export class RootView extends viewSOC.ViewWithChildren
		{
			constructor(viewContext: viewSOC.IViewContext<viewSOC.IView>)
			{
				super(null, null, viewContext);
			}
			public createElement(elementID: string): JQuery
			{
				let element = $('<span>').attr('id', elementID).addClass('replacement');
				return element;
			}

		}

		export class RootViewCreator extends viewSOC.ViewCreator
		{
			public ViewContext: viewSOC.IViewContext<viewSOC.IView>;
			protected instanceCreator(constructorFunction: Function): viewSOC.IType
			{
				return new (<any>constructorFunction)(this.ViewContext);
			}
		}

		export function createParentView(factory: viewSOC.IdentityFactory<viewSOC.IView>) : viewSOC.IViewWithChildren
		{
			let context = new viewSOC.ViewContext<viewSOC.IView>(null);
			context.Factories.push(factory);
			addAutoGenerateIDService(context);
			let parent = new RootView(context);
			return parent;
		}

		export function createRootViewCreator(id: string, parent?: viewSOC.INode): viewSOC.IClassCreator
		{
			let classCreator = new Mocks.MockViews.RootViewCreator(null);
			classCreator.Id = id;
			classCreator.Parent = parent;
			return classCreator;
		}


		export function addAutoGenerateIDService(context: viewSOC.IViewContext<viewSOC.IView>)
		{
			let counter = 0;
			context.addService(viewSOC.Service_ElementIDGenerator, function(v, idprefix)
			{
				counter++;
				return idprefix + "AUTOGENID" + counter.toString();
			});
		}
	}
}