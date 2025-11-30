/// <reference path="./Declarations.ts" />
/// <reference path="./Member Metadata.ts" />

namespace viewSOC
{
	/**
	 * The type name associated with the IType interface.
	 */
	export const InterfaceID_IType = "IType";

/**
	Provides a way to work with metadata on classes and primitives.
	These are represented by functions that have a prototype and have been
	registered with a TypeManager. They have created a TypeInfo, PrimitiveInfo or
	other TypeInfo class and this supplies access to it.
@interface
*/
	export interface IType
	{
		/**
		  Type details of this instance.
		*/
		getTypeInfo() : TypeInfo;

		/**
		* Determines if this class is the same as or
		* is extended from the type supplied.
		@returns True when the type name is the same or extended.
		*/
		instanceOf(typeIdentifier: TypeIdentifier): boolean;

		/**
		Determines if the class is the same or inherits from
		the type supplied. It checks both ancestor classes and interfaces.
		@returns True when the type name is the same or inherits.
		*/
		isAssignableFrom(typeIdentifier: TypeIdentifier): boolean;


		/**
		 * A hack that helps typecast when the TypeManager knows the source
		 * implements an interface, but TypeScript does not.
		 * To use this hack, both the toType and <TResult> must be related.
		 * @example
		 * let x: OldType = new OldType(); // OldType implements ICoolBeans
		 * let newX = x.typeCast<INewType>("INewType");	// INewType interface has been registered as "INewType"
		 * @param toType
		 * @returns this instance, with the typecast applied or if the typecast is not supported,
		 * throws a TypeError.
		 */
		typeCast<TResult>(toType: TypeIdentifier): TResult;

	}
/* This is registered in the TypeManager constructor to avoid this code
	executing before the TypeManager itself is created.
	InterfaceInfo.define(null, InterfaceID_IType);
*/

	/**
	An implementation of IType as a class.

	Provides a way to work with metadata on classes and primitives.
	These are represented by functions that have a prototype and have been
	registered with a TypeManager. They have created a TypeInfo, PrimitiveInfo or
	other TypeInfo class and this supplies access to it.

	Usually you don't subclass this. Instead, TypeManager always uses it as a mixin
	when you 
	 */
	export class TypedClass implements IType
	{
		/**
		 * Returns the TypeInfo for this class.
		 * To register TypeInfo, create an instance of it to setup a member called TypeInfo in its prototype.
		 */
		public getTypeInfo(): TypeInfo
		{
			if (!this._typeInfoAssigned)
			{
				this._typeInfoAssigned = true;
				this._typeInfo = TypeInfo.retrieveTypeInfo(this, false);
			}
			return this._typeInfo;
		}

		/**
		Local reference to prototype['TypeInfo']
		*/
		private _typeInfo: TypeInfo = null;
		private _typeInfoAssigned = false;

		/**
		 * Determines if a type name is either the same or an ancestor class.
		 * @param arg - either a type name or an instance
		 * @return true when the type name or instance is the same or ancestor class.
		 */
		public instanceOf(typeIdentifier: TypeIdentifier): boolean
		{
			return this.getTypeInfo().instanceOf(typeIdentifier);
		}

		/**
		 * Determines if a type name is either the same or an ancestor class,
		 * or an interface that it consumes.
		 * @param arg - either a type name or an instance
		 * @return true when the type name or instance is the same class,
		 * ancestor class, or interface that it consumes.
		 */
		public isAssignableFrom(typeIdentifier: TypeIdentifier): boolean
		{
			return this.getTypeInfo().isAssignableFrom(typeIdentifier);
		}

		/**
		 * A hack that helps typecast when the TypeManager knows the source
		 * implements an interface, but TypeScript does not.
		 * To use this hack, both the toType and <TResult> must be related.
		 * @example
		 * let x: OldType = new OldType(); // OldType implements ICoolBeans
		 * let newX = x.typeCast<INewType>("INewType");	// INewType interface has been registered as "INewType"
		 * @param toType
		 * @returns this instance, with the typecast applied or if the typecast is not supported,
		 * throws a TypeError.
		 */
		public typeCast<TResult>(toType: TypeIdentifier)
		{
			return this.getTypeInfo().typeCast(this, toType);
		}

		protected assertTypeInfo()
		{
			if (_.isNil(this.getTypeInfo()))
				throw new NotSupportedError('Did not create a TypeInfo for this class.');
		}
	}

}