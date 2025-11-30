/// <reference path="Base DifferenceResult classes.ts" />

namespace VersionDifferences
{
	/**
	 * Maps JSON from the server to the classes defined here.
	 */
	export class DiffResultsFactory
	{

		/**
		Singleton to an instance of DiffResultFactory.
		*/
		public static get Default(): DiffResultsFactory
		{
			if (!this._default)
			{
				this._default = new DiffResultsFactory();
			}
			return this._default;
		}
		private static _default = null;

		/**
		Storage for the type map. Keys are the values from the $type property on each DifferenceResult.
		Values are the constructor function.
		*/
		private _typeMap: StringDictionary<Function> = {};

		/**
		 * Each class should register itself in this.
		 * @param typePropertyName
		 * @param constructorFunction
		 */
		public register(typePropertyName: string, constructorFunction: Function)
		{
			this._typeMap[typePropertyName] = constructorFunction;
		}

		public isRegistered(typePropertyName: string): boolean
		{
			return !_.isNil(this._typeMap[typePropertyName]);
		}

		
		/**
		 * Each class should register itself in this.
		 * A wrapper around DiffResults.Factory.Default.register.
		 * @param typePropertyName
		 * @param constructorFunction
		 */
		public static define(typePropertyName: string, constructorFunction: Function)
		{
			DiffResultsFactory.Default.register(typePropertyName, constructorFunction);
		}

		private _handlers: Array<DiffResultFactoryHandler>;

		/**
		 * Registers a DiffResultFactoryHandler.
		 * @param handler
		 */
		public registerHandler(handler: DiffResultFactoryHandler)
		{
			if (!this._handlers)
				this._handlers = new Array<DiffResultFactoryHandler>();
			this._handlers.push(handler);
		}

		/**
		 * Each class should register itself in this.
		 * A wrapper around DiffResults.Factory.Default.register.
		 * @param typePropertyName
		 * @param constructorFunction
		 */
		public static defineHandler(handler: DiffResultFactoryHandler)
		{
			DiffResultsFactory.Default.registerHandler(handler);
		}


		/**
		 * Creates the instance from the type using the registered types
		 and Handlers. Handlers are only used if registered types fails to match.
		 * @param typePropertyName
		 */
		public create(typeName: string): BaseDifferenceResult
		{
			if (!typeName)
				throw new Declarations.ArgumentError();

			if (this._typeMap[typeName] !== undefined)
			{
				let newObj: BaseDifferenceResult = new (<any>this._typeMap[typeName])();
				return newObj;
			}
			else
			{
				if (this._handlers)
					for (let i = 0; i < this._handlers.length; i++)
					{
						let newObj = this._handlers[i].create(typeName);
						if (newObj)
							return newObj;
					}
				throw new Declarations.ConfigurationError(`$type ${typeName} is not registered in the DiffResultsFactory.`);
			}
		}

		/**
		 * Creates the
		 * @param typePropertyName
		 */
		public convert(origObj: Object): BaseDifferenceResult
		{
			if (origObj == null)
				return null;
			if (origObj instanceof Array)
			{
				let result = new ListOfDifferenceResults();
				let objs = <Array<any>>origObj;
				for (let i = 0; i < objs.length; i++)
					result.List.push(this.convert(objs[i]));	//!RECURSION
				return result;
			}
			else
			{
				if (origObj['$type'] === undefined)
					throw new Declarations.ConfigurationError('Invalid object. Missing $type property');
				let typeName = origObj['$type'];

				let newObj = this.create(typeName);
				newObj.populate(origObj, this);
				return newObj;
			}
		}

	}

	/**
	 * Register these handlers when the class maps to multiple type names,
	 and those type names are not predictable. For example, EntityDifferenceResult
	 supports numerous entity types.
	 These are called if the registered type map fails to find a match.
	 */
	export abstract class DiffResultFactoryHandler
	{
		/**
		 * If the type name is supported, it creates the instance.
		 * If not, it returns null.
		 * @param typeName
		 */
		public abstract create(typeName: string): BaseDifferenceResult;
	}


}