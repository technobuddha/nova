/// <reference path="../Declarations.ts" />
/// <reference path="../IClone.ts" />
/// <reference path="../IType.ts" />
/// <reference path="../IIdentity.ts" />
/// <reference path="../Member Metadata.ts" />


namespace viewSOC
{
	/**
	 * The type name associated with the INodeContext interface.
	 */
	export const InterfaceID_INodeContext = "INodeContext";

	/**
	Nodes - especially Views - need access to a variety of information
	which is supplied through INodeContext objects.
	*/
	export interface INodeContext<T extends IIdentity> extends IClone<INodeContext<T>>
	{
		/**
		Required. The factory available for allow creating more nodes.
		*/
		Factories: IdentityFactories<T>;
		/**
		 * Uses the Factories to find a matching IdentityMapper.
		 * @param matcher
		 */
		getMapper(matcher: IdentityMatch|IdentityMatch[]): IIdentityMapper<T>;

		///**
		//Creates an instance of the node defined by the nodeMapper.
		//@param nodeMapper - The definition of the node selected to be created.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//create(nodeMapper: IIdentityMapper<T>, id: string, parent: IIdentity) : T;

		addService(id: string, item: any);

		getService<T>(id: string): T;
	}
	InterfaceInfo.define(null, InterfaceID_INodeContext, [InterfaceID_IClone_Of_T]);

	/**
	 * An implementation of INodeContext
	 */
	export class NodeContext<T extends IIdentity> extends TypedClass implements INodeContext<T>
	{
		constructor()
		{
			super();
			this._factories = new IdentityFactories<T>();
		}

		/**
		Required. The factories available for allow creating more nodes.
		This is a stack of IdentityFactory designed to let new NodeContexts to
		create their own instance as a clone of the original and push on new items.
		*/
		public get Factories(): IdentityFactories<T>
		{
			return this._factories;
		}
		private _factories: IdentityFactories<T>;

		/**
		 * Uses the Factories to find a matching IdentityMapper.
		 * @param matcher
		 */
		public getMapper(matcher: IdentityMatch|IdentityMatch[]): IIdentityMapper<T>
		{
			return this.Factories.getMapper(matcher);
		}
		///**
		//Creates an instance of the node defined by the nodeMapper.
		//@param nodeMapper - The definition of the node selected to be created.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public create(nodeMapper: IIdentityMapper<T>, id: string, parent: IIdentity) : T
		//{
		//	return this.Factories.create(nodeMapper, id, parent);
		//}
//#region Services
/**
	Services are much like in .net's IServiceContainer. 
	They are additional objects registered by the context creator to allow internal features
	that are application specific to have access to those objects.
	Each service has a string ID used to identify it.
*/
		private _services: StringDictionary<any> = null;

		/**
		 * Registers a service.
		 * @param id - The unique id to find the server with getService. If it already exists, the old one will be replaced.
		 * @param item - The item for that service.
		 */
		public addService(id: string, item: any)
		{
			if (!this._services)
				this._services = {};
			this._services[id] = item;
		}

		/**
		 * Retrieves the service based on the id.
		 * @param id
		 * @returns when found, it is typecasted. When not found, it returns null.
		 */
		public getService<T>(id: string): T
		{
			if (this._services && this._services[id] !== undefined)
				return <T> this._services[id];
			return null;
		}

//#endregion


//#region IClone
		/**
		Creates a new object that is a copy of the original.
		Implementers may determine if properties are deep or shallow copied.
		The Factories property is cloned here. There is a new object for it,
		so you can easily add your own, but the Nodefactory objects it contains
		are NOT cloned. Don't modify them directly. Since they have their own
		clone() method, you can clone them and modify the clone. However, the best
		way to change a IdentityFactory is to override the original by creating a new one
		with the changes that will take precidence once the new IdentityFactory is pushed
		onto IdentityFactories stack.
		*/
		public clone(): INodeContext<T>
		{
			let context = this.newInstance();
			context.copyFrom(this);
			return context;
		}

		public newInstance(): INodeContext<T>
		{
			return new (<any>this).constructor();
		}

		public copyFrom(source: INodeContext<T>)
		{
			this._factories = source.Factories.clone();
			this._services = (<NodeContext<T>>source)._services;
		}
//#endregion
	}
	ClassInfo.define('viewSOC', NodeContext, null, [InterfaceID_IClone_Of_T], ParameterlessCreator);

}