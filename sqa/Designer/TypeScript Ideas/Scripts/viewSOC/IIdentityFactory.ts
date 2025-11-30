/// <reference path="Declarations.ts" />
/// <reference path="IClone.ts" />
/// <reference path="IType.ts" />
/// <reference path="Member Metadata.ts" />
/// <reference path="IIdentity.ts" />
/// <reference path="IStack.ts" />


namespace viewSOC
{
	/**
	 * The type name associated with the IIdentityFactoryCore interface.
	 */
	export const InterfaceID_IIdentityFactoryCore_Of_T = "IIdentityFactoryCore_Of_T";

	/**
	 * The type name associated with the IIdentityFactory interface.
	 */
	export const InterfaceID_IIdentityFactory_Of_T = "IIdentityFactory_Of_T";


	/**
	Pattern for factories that know how to generate classes that implement IIdentity
	*/
	export interface IIdentityFactoryCore<T extends IIdentity>
	{
		/**
		Finds a IdentityMapper based on the provided criteria.
		When it contains an array, it uses each in the order supplied fully searching the available nodeMappers
		before moving onto the next one.
		@returns the IdentityMapper found or null.
		*/
		getMapper(nodeMapperMatch: IdentityMatch|IdentityMatch[]): IIdentityMapper<T>;

		/**
		Finds the IdentityMapper and returns its ClassCreator.
		*/
		makeClassCreatorInstance(nodeMapperMatch: IdentityMatch): IClassCreator;

		/**
		Finds the IdentityMapper and returns its ClassCreator.
		*/
		makeClassCreatorInstance(nodeMapperMatches: IdentityMatch[]): IClassCreator;

//		/**
//		Creates an instance of the node defined by the nodeMapper.
//		@param nodeMapper - The definition of the node selected to be created.
//		@param id - the value to assign to the ID property of the new Identity.
//		@param parent - The parent Identity. Null if no parent.
//		*/
//		create(nodeMapper: IIdentityMapper<T>, id: string, parent: IIdentity) : T;
//
//		/**
//		Creates an instance of the node defined by finding the IdentityMapper whose ID
//		is set to nodeMapperID.
//		@param nodeMapperID - Match to the ID on a IdentityMapper object.
//		@param id - the value to assign to the ID property of the new Identity.
//		@param parent - The parent Identity. Null if no parent.
//		*/
//		createById(nodeMapperID: string, id: string, parent: IIdentity): T;
//
//		/**
//		Creates an instance of the node defined by finding the IdentityMapper that
//		has a Model that is the same or extended from the TypeIdentifier supplied.
//		Optionally supply a category name to further search.
//		@param modelType - Match to the Model on a IdentityMapper object. This type name
//		must be an exact match or an inherited class.
//		@param category - Match to the Categories on IdentityMapper. Start with ~ to define a regex.
//		@param id - the value to assign to the ID property of the new Identity.
//		@param parent - The parent Identity. Null if no parent.
//		*/
//		createByModel(modelType: TypeInfoSource, category: string, id: string, parent: IIdentity): T;
	}
	InterfaceInfo.define(null, InterfaceID_IIdentityFactoryCore_Of_T);

	/**
	Interface for the IIdentityFactory API that targest IdentityFactory objects.
	*/
	export interface IIdentityFactory<T extends IIdentity> extends IIdentityFactoryCore<T>
	{
		/**
		An optional ID used when the factory is part of a IdentityFactories collection.
		*/
		ID: string;

		/**
		 Registers a IdentityMapper with the factory 
		*/
		map(nodeMapper: IIdentityMapper<T>) : void;

	}
	InterfaceInfo.define(null, InterfaceID_IIdentityFactory_Of_T, [InterfaceID_IIdentityFactoryCore_Of_T]);

	/**
	Implements the IIdentityFactory interface.
	*/
	export class IdentityFactory<T extends IIdentity> extends TypedClass implements IIdentityFactory<T>, IClone<IdentityFactory<T>>
	{
		constructor(id?: string)
		{
			super();
			this.ID = _.defaultTo(id, null);
		}
//#region IIdentityFactory extensions
		/**
		An optional ID used when the factory is part of a IdentityFactories collection.
		*/
		ID: string;

		/**
		Storage for registered nodeMappers.
		*/
		private _mappers: List<IIdentityMapper<T>> = new List<IIdentityMapper<T>>();

		/**
		 Registers a IdentityMapper with the factory .
		*/
		public map(nodeMapper: IIdentityMapper<T>) : void
		{
			if (nodeMapper)
				this._mappers.add(nodeMapper);
			else
				throw new ArgumentError();
		}

		/**
		 * Returns a reference to storage for mappers.
		 * This is mostly for testing. Use other methods to manipulate it.
		 */
		public getMappers(): List<IIdentityMapper<T>>
		{
			return this._mappers;
		}
//#endregion IIdentityFactory extensions

//#region IIdentityFactoryCore
		/**
		Overloaded. Expects IdentityMapperMatch or IdentityMapperMatch[]
		Finds a IdentityMapper based on the provided criteria.
		@returns the IdentityMapper found or null.
		*/
		public getMapper(object: IdentityMatch|IdentityMatch[]): IIdentityMapper<T>
		{
			if (!object)
				throw new ArgumentError();
			if (!_.isArray(object))
				return this.getMapperMatchOne(object);
			return this.getMapperMatchMultiple(<IdentityMatch[]>object);
		}

		/**
		Finds a IdentityMapper based on the provided criteria.
		@returns the IdentityMapper found or null.
		*/
		private getMapperMatchOne(nodeMapperMatch: IdentityMatch): IIdentityMapper<T>
		{
			return this._mappers.first((item)=> nodeMapperMatch.isMatch(item));
		}

		/**
		Finds a IdentityMapper based on the provided criteria.
		It uses each in the order supplied fully searching the available nodeMappers
		before moving onto the next one.
		@returns the IdentityMapper found or null.
		*/
		private getMapperMatchMultiple(nodeMapperMatches: IdentityMatch[]): IIdentityMapper<T>
		{
			for (let i = 0; i < nodeMapperMatches.length; i++)
			{
				let result = this.getMapperMatchOne(nodeMapperMatches[i]);
				if (result)
					return result;
			}
			return null;
		}

		/**
		Finds the IdentityMapper and returns its ClassCreator.
		*/
		public makeClassCreatorInstance(nodeMapperMatches: IdentityMatch|IdentityMatch[]): IClassCreator
		{
			let mapper = this.getMapper(nodeMapperMatches);
			if (mapper)
				return mapper.makeClassCreatorInstance();
			throw new ConfigurationError('Mapper not found');
		}

		///**
		//Creates an instance of the node defined by the nodeMapper.
		//@param nodeMapper - The definition of the node selected to be created.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public create(nodeMapper: IIdentityMapper<T>, id: string, parent: IIdentity) : T
		//{
		//	return nodeMapper.create(id, parent);
		//}

		///**
		//Creates an instance of the node defined by finding the IdentityMapper whose ID
		//is set to nodeMapperID.
		//@param nodeMapperID - Match to the ID on a IdentityMapper object.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public createById(nodeMapperID: string, id: string, parent: IIdentity): T
		//{
		//	let matcher = new IdentityMatch(null, new IDMatcher(nodeMapperID));
		//	let nodeMapper = this.getMapperMatchOne(matcher);
		//	if (nodeMapper)
		//		return this.create(nodeMapper, id, parent);
		//	return null;
		//}

		///**
		//Creates an instance of the node defined by finding the IdentityMapper that
		//has a Model that is the same or extended from the TypeIdentifier supplied.
		//Optionally supply a category name to further search.
		//@param modelType - Match to the Model on a IdentityMapper object. This type name
		//must be an exact match or an inherited class.
		//@param category - Match to the Categories on IdentityMapper. Start with ~ to define a regex.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public createByModel(modelType: TypeInfoSource, category: string, id: string, parent: IIdentity): T
		//{
		//	let all = new AllMatcher([]);
		//	if (modelType)
		//		all.MatchList.push(new ModelTypeInfoMatcher(modelType));
		//	if (category)
		//		all.MatchList.push(new CategoriesMatcher(category));
		//	let matcher = new IdentityMatch(Identity, all);
		//	let nodeMapper = this.getMapperMatchOne(matcher);
		//	if (nodeMapper)
		//		return this.create(nodeMapper, id, parent);
		//	return null;
		//}
//#endregion IIdentityFactoryCore

//#region IClone
		/**
		Creates a new object that is a copy of the original.
		*/
		public clone(): IdentityFactory<T>
		{
			let newContainer = this.newInstance();
			newContainer.copyFrom(this);
			return newContainer;
		}

		public newInstance(): IdentityFactory<T>
		{
			return new IdentityFactory<T>();
		}

		public copyFrom(source: IdentityFactory<T>) : void
		{
			this.ID = source.ID;
			this._mappers.list_CopyFrom(source._mappers);
		}

//#endregion cloning
	}
	export class IdentityFactoryCreator extends BaseClassCreator
	{
		public Id: string;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.Id);
		}
	}


	ClassInfo.define('viewSOC', IdentityFactory, null,
		[InterfaceID_IIdentityFactory_Of_T, InterfaceID_IClone_Of_T], IdentityFactoryCreator);

	/**
	 * Keeps a STACk of nodefactories that will be used
	 * to execute each IIdentityFactory function. All IdentityFactorys have an ID to find them in the stack.
	 * The goal is to allow this stack to be shared, but each consumer of it can
	 * create their own IdentityFactories, usually by pushing the existing IdentityFactory items and their own
	 * that override those before them.
	 */
	export class IdentityFactories<T extends IIdentity> extends Stack<IIdentityFactory<T>> 
		implements IIdentityFactoryCore<T>, IClone<IdentityFactories<T>>
	{
		/**
		 * Finds the first Identityfactory whose ID matches.
		 * Returns the found instance or null if not found.
		 * @param id
		 */
		public find(id: string): IIdentityFactory<T>
		{
			return this.first((item) => item.ID == id);
		}

//#region IIdentityFactoryCore
		/**
		Overloaded. Expects IdentityMapperMatch or IdentityMapperMatch[]
		Finds a IdentityMapper based on the provided criteria.
		@returns the IdentityMapper found or null.
		*/
		public getMapper(object: IdentityMatch|IdentityMatch[]): IIdentityMapper<T>
		{
			return <IIdentityMapper<T>>this.firstNonNull((item) => item.getMapper(object));

		}
		/**
		Finds the IdentityMapper and returns its ClassCreator.
		*/
		public makeClassCreatorInstance(nodeMapperMatches: IdentityMatch|IdentityMatch[]): IClassCreator
		{
			return <IClassCreator>this.firstNonNull((item) => item.makeClassCreatorInstance(<IdentityMatch[]>nodeMapperMatches));
		}


		///**
		//Creates an instance of the node defined by the nodeMapper.
		//@param nodeMapper - The definition of the node selected to be created.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public create(nodeMapper: IIdentityMapper<T>, id: string, parent: IIdentity) : T
		//{
		//	return nodeMapper.create(id, parent);
		//}

		///**
		//Creates an instance of the node defined by finding the IdentityMapper whose ID
		//is set to nodeMapperID.
		//@param nodeMapperID - Match to the ID on a IdentityMapper object.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public createById(nodeMapperID: string, id: string, parent: IIdentity): T
		//{
		//	return <T>this.firstNonNull((item) => item.createById(nodeMapperID, id, parent));
		//}

		///**
		//Creates an instance of the node defined by finding the IdentityMapper that
		//has a Model that is the same or extended from the TypeIdentifier supplied.
		//Optionally supply a category name to further search.
		//@param modelType - Match to the Model on a IdentityMapper object. This typeIdentifier
		//must be an exact match or an inherited class.
		//@param category - Match to the Categories on IdentityMapper. Start with ~ to define a regex.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public createByModel(modelType: TypeInfoSource, category: string, id: string, parent: IIdentity): T
		//{
		//	return <T>this.firstNonNull((item) => item.createByModel(modelType, category, id, parent));
		//}


//#endregion IIdentityFactoryCore

//#region IClone
		/**
		Creates a new object that is a copy of the original.
		The stack itself is a new object, but its contents are the original IdentityFactory items.
		The goal is to let you create new IdentityFactories that have a different list of
		IdentityFactory items. Usually you will keep the same list and on push new ones
		that will be evaluated before the originals.

		It performs a shallow copy of child IdentityFactory objects, even though those objects implement IClone too.
		*/
		public clone(): IdentityFactories<T>
		{
			let newContainer = this.newInstance();
			newContainer.copyFrom(this);
			return newContainer;
		}

		public newInstance(): IdentityFactories<T>
		{
			return new IdentityFactories<T>();
		}

		public copyFrom(source: IdentityFactories<T>) : void
		{
			this.stack_CopyFrom(source);
		}

//#endregion cloning
	}

	ClassInfo.define('viewSOC', IdentityFactories, null,
		[InterfaceID_IIdentityFactoryCore_Of_T, InterfaceID_IClone_Of_T], NotITypeParameterlessCreator);

	/**
	 * Combines details to match to a mapper with create an instance from the mapper found.
	 */
	export class IdentityFactoryResolver
	{
		public constructor(id: string, mapperMatch: IdentityMatch|IdentityMatch[], constructorParameters: IClassCreator)
		{
			if (!id || !mapperMatch || !constructorParameters)
				throw new ArgumentError('no null parameters');
			this.ID = id;
			this.MapperMatch = mapperMatch;
			this.ConstructorParameters = constructorParameters;
		}

		public ID: string;
		/**
		Finds the matching IdentityMapper in the factory.
		*/
		public MapperMatch: IdentityMatch|IdentityMatch[];

		/**
		Provides values for the parameters passed into the constructor of the View.
		It uses the same ClassCreator type as the factory itself uses,
		however it does not use its create function. Therefore, pass null into the
		ClassCreator's constructor instead of a constructorFunction.
		*/
		public ConstructorParameters: IClassCreator;

		/**
		 * Finds a match in the factory and creates the instance,
		 * @param factories
		 */
		public findAndCreate(factories: IdentityFactories<IIdentity>): IView
		{
			let mapper = factories.getMapper(this.MapperMatch);
			if (!mapper)
				throw new ConfigurationError(`The token named ${this.ID} uses an IdentityMatch that does not match to any View.`);
			return this.create(mapper);
		}

		/**
		 * Creates an instance from the Mapper found.
		 * @param mapperFound
		 */
		public create(mapperFound: IIdentityMapper<IIdentity>): IView
		{
			if (mapperFound)
			{
				let classCreator = mapperFound.makeClassCreatorInstance();
				let availableNames = Object.getOwnPropertyNames(this.ConstructorParameters);
				for (let i = 0; i < availableNames.length; i++)
				{
					let name = availableNames[i];
					if ((name === 'constructor') || (name.indexOf('_') === 0))
						continue;
					classCreator[name] = this.ConstructorParameters[name];
				}
				return <IView>classCreator.create();
			}
			return null;
		}
	}

}