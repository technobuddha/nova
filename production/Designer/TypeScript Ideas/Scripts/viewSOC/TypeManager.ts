/// <reference path="Declarations.ts" />
/// <reference path="IType.ts" />
/// <reference path="Member Metadata.ts" />
/// <reference path="IMemberResolver.ts" />
/// <reference path="IList.ts" />
/// <reference path="IStack.ts" />

namespace viewSOC
{
	/**
	For parameters that accept either a TypeInfo, constructor function or an instance of an object
	whose constructor function is registered to a TypeInfo.
	*/
	export declare type TypeInfoSource = Function|Object|TypeScriptTypeInfo;

/**
Provides tools for types - classes, primitives, and interfaces.
You can:
	* It acts as a factory to create an object from its type name, basically 
	  Object.create() but with additional parameter verification.
	* Determine if one type name is an instance of another name.
	* Determine if one type name is assignable from another name,
	  taking both ancestor classes and interfaces into account.

Built around classes that inherit from IIdentity, which supplies
the type name on the class.
@class
*/
	export class TypeManager extends MemberResolver
	{
		/**
		 * Optionally pass in MemberResolver.Default to ensure the built in types are part of your instance.
		 * @param startWith
		 */
		constructor(fallback?: IMemberResolver)
		{
			super(fallback);
			if (!fallback)
			{
				this.registerEarlyTypes();
			}
		}

		/**
		 * Types that are usually loaded before TypeManager class is created need to avoid
		 * self registering. Instead, this is where they get registered.
		 */
		protected registerEarlyTypes()
		{
			new InterfaceInfo(this, InterfaceID_IClone_Of_T);
			new InterfaceInfo(this, InterfaceID_IType);

			new InterfaceInfo(this, InterfaceID_IList_Of_T);
			new InterfaceInfo(this, InterfaceID_IStack_Of_T);
			new ClassInfo(this, 'viewSOC', TypedClass, null, [InterfaceID_IType], null);
			new ClassInfo(this, 'viewSOC', List , null, [InterfaceID_IList_Of_T], NotITypeParameterlessCreator);
			new ClassInfo(this, 'viewSOC', Stack, null, [InterfaceID_IStack_Of_T], NotITypeParameterlessCreator);

		}

		/**
		Singleton to an instance of TypeManager.
		*/
		public static get Default(): TypeManager
		{
			
			return <TypeManager>MemberResolver.Default;
		}
		public static get Current(): TypeManager
		{
			return <TypeManager>MemberResolver.Current;
		}


		/**
		 * Gets a MemberInfo and returns it strongly typed to InterfaceInfo.
		 * @param memberName
		 * @param required
		 */
		public getInterfaceInfo(memberName:string, required?: boolean): InterfaceInfo
		{
			let info = this.getMemberInfo(memberName, required);
			if (info)
				if (info.MemberType === MemberType.Interface)
					return <InterfaceInfo>info;
				else
					throw new ArgumentError('Specified name is not a interface name.');
			return null;
		}


		/**
		 * Gets a MemberInfo and returns it strongly typed to ClassInfo.
		 * @param className
		 * @param required
		 */
		public getClassInfo(typeIdentifier: TypeIdentifier, required?: boolean): ClassInfo
		{
			let info = this.getTypeInfo(typeIdentifier, required);
			if (info)
				if (info.MemberType === MemberType.Class)
					return <ClassInfo>info;
				else
					throw new ArgumentError('Specified name is not a class name.');
			return null;
		}

		/**
		 * Gets a MemberInfo and returns it strongly typed to PrimitiveInfo.
		 * @param className
		 * @param required
		 */
		public getPrimitiveInfo(typeIdentifier: TypeIdentifier, required?: boolean): PrimitiveInfo
		{
			let info = this.getTypeInfo(typeIdentifier, required);
			if (info)
				if (info.MemberType === MemberType.Primitive)
					return <PrimitiveInfo>info;
				else
					throw new ArgumentError('Specified name is not a primitive name.');
			return null;
		}

		/**
		 * Returns true if the membername or constructor function is registered.
		 */
		public isRegistered(typeIdentifier: TypeIdentifier): boolean
		{
			assertDefined(typeIdentifier, 'typeIdentifier');
			if (typeof typeIdentifier === 'string')
				return this._typeMap[<string> typeIdentifier] !== undefined;
			return this.getTypeInfo(<Function>typeIdentifier, false) !== null;
		}


		/**
		 * Determines if the constructorFunction in constructorFunctionActual is the same or 
		 * was extended from constructorFunctionExtendedFrom.
		 * Does not look at interfaces, only ancestor classes.
		 * @param typeIdentifierActual
		 * @param typeIdentifierExtendedFrom
		 */
		public instanceOf(typeIdentifierActual: TypeIdentifier, 
			typeIdentifierExtendedFrom: TypeIdentifier): boolean
		{
			let info = this.getTypeInfo(typeIdentifierActual, true);
			if (info.MemberType !== MemberType.Class)
				throw new ArgumentError('TypeName is not a class');
			return (<ClassInfo>info).instanceOf(typeIdentifierExtendedFrom);
		}

		/**
		 * Determines if the type in typeIdentifierActual is the same or 
		 * was extended from typeIdentifierExtendedFrom.
		 * Does not look at interfaces, only ancestor classes.
		 * @param typeIdentifierActual
		 * @param typeIdentifierExtendedFrom
		 */
		public isAssignableFrom(typeIdentifierActual: TypeIdentifier, typeIdentifierExtendedFrom: TypeIdentifier): boolean
		{
			assertDefined(typeIdentifierActual, 'typeIdentifierActual');
			assertDefined(typeIdentifierExtendedFrom, 'typeIdentifierExtendedFrom');
			let info: MemberInfo = (typeof typeIdentifierActual === 'string') ?
				this.getMemberInfo(typeIdentifierActual, true) :
				this.getTypeInfo(typeIdentifierActual, true);

			if ((info.MemberType & (MemberType.Class | MemberType.Interface)) === 0)
				throw new ArgumentError('TypeName is not a Type');

			let extendedFrom: string;
			if (typeof typeIdentifierExtendedFrom === 'string')
				extendedFrom = typeIdentifierExtendedFrom;
			else
			{
				let extendedInfo = this.getTypeInfo(typeIdentifierExtendedFrom, true);
				extendedFrom = extendedInfo.MemberName;
			}

			return (<TypeScriptTypeInfo>info).isAssignableFrom(extendedFrom);
		}

		/**
		 * Creates an instance of the ClassCreator associated with the constructor function, 
		   attached to the constructor function.
		 * @param typeIdentifier
		 */
		public makeClassCreatorInstance(typeIdentifier: Function) : IClassCreator
		{
			let info = this.getTypeInfo(typeIdentifier, true);
			if (info.MemberType !== MemberType.Class)
				throw new ArgumentError('TypeName is not a Class');
			return (<ClassInfo>info).makeClassCreatorInstance();

		}

	/**
		* Resolves the MemberInfo given so many sources:
		* Existing MemberInfo - returns unchanged
		* Constructor Function - gets the attached TypeInfo
		* String - Uses it as the name of a member, searching for it
		* Null - returns null
		* Anything else - Returns the attached TypeInfo of the object's prototype.
		* Anything that cannot be converted throws an exception.
		* @param source
		*/
		public toMemberInfo(source: any): MemberInfo
		{
			if (_.isNil(source))
				return null;
			if (source instanceof MemberInfo)
				return <MemberInfo>source;
			if (typeof source === 'string')
				return this.getMemberInfo(<string>source, true);
			
			return TypeInfo.retrieveTypeInfo(source);
		}

		/**
		 * Same as toMemberInfo, but typecasts to TypeScriptTypeInfo.
		 * @param source
		 */
		public toTypeScriptTypeInfo(source: any): TypeScriptTypeInfo
		{
			let info = this.toMemberInfo(source);
			if (info)
				if (info instanceof TypeScriptTypeInfo)
					return <TypeScriptTypeInfo>info;
				else
					throw new ArgumentError('source is not a TypeScriptTypeInfo');
			return null;
		}

		/**
		 * Same as toMemberInfo, but typecasts to ypeInfo.
		 * @param source
		 */
		public toTypeInfo(source: any): TypeInfo
		{
			let info = this.toMemberInfo(source);
			if (info)
				if (info instanceof TypeInfo)
					return <TypeInfo>info;
				else
					throw new ArgumentError('source is not a TypeInfo');
			return null;
		}

		/**
		 * Same as toMemberInfo, but typecasts to ClassInfo.
		 * @param source
		 */
		public toClassInfo(source: any): ClassInfo
		{
			let info = this.toMemberInfo(source);
			if (info)
				if (info instanceof ClassInfo)
					return <ClassInfo>info;
				else
					throw new ArgumentError('source is not a ClassInfo');
			return null;
		}

		/**
		 * Same as toMemberInfo, but typecasts to PrimitiveInfo.
		 * @param source
		 */
		public toPrimitiveInfo(source: any): PrimitiveInfo
		{
			let info = this.toMemberInfo(source);
			if (info)
				if (info instanceof PrimitiveInfo)
					return <PrimitiveInfo>info;
				else
					throw new ArgumentError('source is not a PrimitiveInfo');
			return null;
		}

	}


	/**
	 * Registers the standard primitives in TypeManager.
	 * Number, Boolean, String, Date
	 * @param typeManager
	 */
	export function populateWithPrimitiveInfo(memberResolver: IMemberResolver): void
	{
		// Number without conversion
		new PrimitiveInfo(memberResolver, Number,
			(value: any) => 
			{
				if (typeof value !== 'number')
					throw new MemberInfoValidationError('Not a number');
			},
			(value: any) => value, 
			0);
		// Boolean without conversion
		new PrimitiveInfo(memberResolver, Boolean,
			(value: any) => 
			{
				if (typeof value !== 'boolean')
					throw new MemberInfoValidationError('Not a boolean');
			},
			(value: any) => value,
			false);
		// String without conversion
		new PrimitiveInfo(memberResolver, String,
			(value: any) => 
			{
				if (typeof value !== 'string')
					throw new MemberInfoValidationError('Not a string');
			},
			(value: any) => value,
			'');
		// Date without conversion
		new PrimitiveInfo(memberResolver, Date,
			(value: any) => 
			{
				if (typeof value !== 'object' || Object.prototype.toString.call(value) !== '[object Date]')
					throw new MemberInfoValidationError('Not a Date');
			},
			(value: any) => value,
			null);

	}

	let defaultTypeManager = new TypeManager();
	populateWithPrimitiveInfo(defaultTypeManager);
	MemberResolver.Default = defaultTypeManager;

}