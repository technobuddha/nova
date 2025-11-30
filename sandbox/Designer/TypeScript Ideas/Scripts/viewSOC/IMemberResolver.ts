/// <reference path="./Declarations.ts" />
/// <reference path="./IType.ts" />
/// <reference path="./Member Metadata.ts" />
namespace viewSOC
{

/**
Describes the basics for storing and retrieving MemberInfo objects.
@interface
*/
	export interface IMemberResolver
	{
		/**
		Resolves a MemberInfo object from a given memberName.
		@param memberName
		@param required - When true, throw an exception if memberName is not found.
		@returns The object found or null if not found.
		*/
		getMemberInfo(memberName: string, required?: boolean): MemberInfo;

		/**
		Resolves a TypeInfo object from a given memberName.
		@param memberName
		@param required - When true, throw an exception if memberName is not found.
		@returns The object found or null if not found.
		*/
		getTypeInfo(memberName: TypeIdentifier, required?: boolean): TypeInfo;

		/**
		 Adds typeInfo to the membership
		*/
		registerTypeInfo(typeInfo: TypeScriptTypeInfo): void;

	}

/**
Implements the basics for storing and retrieving MemberInfo objects.
@class
*/
	export abstract class MemberResolver implements IMemberResolver
	{
		constructor(fallback?: IMemberResolver)
		{
			this._typeMap = {};
			this._fallback = _.defaultTo(fallback, null);
		}

		/**
		When assigned, an additional member resolver will be used if this one does not find a member.
		Allows for MemberResolver.Default to be attached to the system types in the fallback and app types to be 
		in a new TypeManager.
		*/
		protected _fallback: IMemberResolver;

		/**
		Singleton to an instance of MemberResolver.
		*/
		public static get Default(): IMemberResolver
		{
			if (!this._default)
			{
				throw new NotImplementedError('Must assign MemberResolver.Default');
			}
			return this._default;
		}
		private static _default = null;
		public static set Default(value: IMemberResolver)
		{
			this._default = value;
		}

		/**
		The latest MemberResolver on the stack.
		If the stack has not been added, it is just the default.
		*/
		public static get Current(): IMemberResolver
		{
			return this._current || this.Default;
		}
		public static pushCurrent(memberResolver: IMemberResolver)
		{
			this._stack.push(memberResolver);
			this._current = memberResolver;
		}
		public static popCurrent() : IMemberResolver
		{
			this._current = this._stack.pop() || null;
			return this._current;
		}
		private static _current: IMemberResolver = null;
		private static _stack: Array<IMemberResolver> = [];


		/**
		Number of registered items in the map.
		*/
		public get length(): Number
		{
			return Object.keys(this._typeMap).length
		}

		/**
		 * Instances of TypeScriptTypeInfo will call this to attach themselves to the MemberResolver.
		 * @param typeInfo
		 */
		public registerTypeInfo(typeInfo: TypeScriptTypeInfo)
		{
			assertDefined(typeInfo, 'typeInfo');
			this._typeMap[typeInfo.MemberName] = typeInfo;
		}
		protected _typeMap: { [memberName: string] : MemberInfo; };

		/**
		Resolves a MemberInfo object from a given memberName.
		@param memberName
		@param required - When true, throw an exception if memberName is not found.
		@returns The object found or null if not found.
		*/
		public getMemberInfo(memberName: string, required? : boolean) : MemberInfo
		{
			if (this._typeMap[memberName] === undefined)
			{
				if (this._fallback)
				{
					return this._fallback.getMemberInfo(memberName, required);
				}
				if (required)
					throw new ArgumentError(`Could not find member name ${memberName} in the MemberResolver.`);
				return null;
			}
			return  this._typeMap[memberName];
		}

		/**
		 * Finds the matching TypeInfo that uses the constructor function.
		 * @param constructorFunction
		 * @param required
		 * @returns the object or null if not found.
		 */
		public getTypeInfo(typeIdentifier: TypeIdentifier, required?: boolean): TypeInfo
		{
			assertDefined(typeIdentifier, 'typeIdentifier');
			if (typeof typeIdentifier === 'string')
			{
				let info = this.getMemberInfo(<string> typeIdentifier, required);
				if (info instanceof TypeInfo)
					return <TypeInfo> info;
				throw new ArgumentError('typeIdentifier does not specify a TypeInfo.');
			}

			let constructorFunction = <Function> typeIdentifier;
			for (let name in this._typeMap)
			{
				let info = this._typeMap[name];
				if (info instanceof TypeInfo)
					if ((<TypeInfo>info).ConstructorFunction === constructorFunction)
						return <TypeInfo>info;
			}
			if (this._fallback)
				return this._fallback.getTypeInfo(typeIdentifier, required);
			if (required)
				throw new Error();
			return null;
		}


	}
}