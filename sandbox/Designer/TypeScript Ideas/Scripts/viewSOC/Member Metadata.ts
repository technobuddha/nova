/// <reference path="./Declarations.ts" />
namespace viewSOC
{
	/**
	* Types are referenced by string. In many cases, they can be referenced by their constructor function.
	* Functions that allow both use this.
	*/
	export declare type TypeIdentifier = string|Function;

	/**
	Each MemberInfo subclass identifies itself with this.
	It is a bitset oriented enum type.
	*/
	export enum MemberType
	{
		Class = 0x01,
		Interface = 0x02,
		Primitive = 0x04,
		Property = 0x08
	}

	/**
	 * The name of the property assigned to a constructor function's prototype
	 * that holds a TypeInfo object.
	 */
	export const TypeInfoPropertyName = '_typeInfo';

	/**
	 * The name of the namespace associated with all primitive objects.
	 */
	export const PrimitiveInfoNamespace = 'PrimitiveInfo';

	/**
	 * Validation errors.
	 */
	export class ValidationError extends Error
	{
	}

	export class MemberInfoValidationError extends ValidationError
	{
	}


	/**
	 * Represents any declared (named) member of structures declared.
	 */
	export abstract class MemberInfo
	{
		/**
		 * Constructor
		 * @param memberResolver - If null, it will use MemberResolver.Default
		 * @param memberName
		 */
		constructor(memberResolver: IMemberResolver, memberName: string)
		{
			if (!memberName)
				throw new ArgumentError('memberName');
			this._memberResolver = memberResolver ? memberResolver : MemberResolver.Current;
			this._memberName = memberName;
		}

		/**
		Provides a reference to its factory.
		*/
		public get MemberResolver() : IMemberResolver
		{
			return this._memberResolver;
		}
		protected _memberResolver: IMemberResolver;


		/**
		 * Gives a name to the class the extends MemberInfo
		 */
		public get MemberType(): MemberType
		{
			return this.getMemberType();
		}
		protected abstract getMemberType() : MemberType;

		/**
		The string representation of the member. A unique name for every member
		within its scope. For class and interface, it should contain namespace and name.
		For child members of classes and interfaces, it should be the name of the child member.
		*/
		public get MemberName(): string
		{
			return this._memberName;
		}

		private _memberName: string;

		/**
		 * Indicates this Info is an exact match for the requested member name.
		 * @param memberName
		 */
		public isExactMatch(memberName: string): boolean
		{
			return memberName === this.MemberName;
		}

		/**
		Call with the factory before requesting
		*/
		protected resolve() : void
		{
		}

	}

	/**
	 * For any Member that is a Type known to the TypeScript compiler: class, primitive, and interface.
	 */
	export abstract class TypeScriptTypeInfo extends MemberInfo
	{
		/**
		 * Constructor
		 * @param memberResolver - If null, it will use MemberResolver.Default
		 * @param memberName
		 */
		constructor(memberResolver: IMemberResolver, memberName: string)
		{
			super(memberResolver, memberName);
			this._memberResolver.registerTypeInfo(this);
		}
		/**
		 * Checks all inheritance chains: extends and implements
		for a matching name. Returns true if found.
		 * @param typeName
		 */
		public abstract isAssignableFrom(typeName: string) : boolean;

		/**
		 * Resolves a type based on its name. Ensures the type resolved matches
		 * types that are supported by TypeScriptTypeInfo
		 * @param typeName
		 * @param memberGroups - Optional bitwise OR together all MemberTypes desired.
		 If the typeName is not a match, it is an exception.
		If not supplied, all membergroups are valid.
		 */
		public getType(typeName: string, memberGroups? : MemberType) : TypeScriptTypeInfo
		{
			if (memberGroups == null)
				memberGroups = MemberType.Interface | MemberType.Class | MemberType.Primitive;
			let result = this._memberResolver.getMemberInfo(typeName, true);
			if ((result.MemberType & memberGroups) !== 0)
				return <TypeScriptTypeInfo>result;
			throw new ArgumentError();
		}

	}

	/**
	 * For interface types.
	 * Unlike classes and primitives, interfaces do not exist at runtime. They are a compiler construct of TypeScript.
	 * As a result, runtime must use string naming, not a constructor function, to identify them.
	 */
	export class InterfaceInfo extends TypeScriptTypeInfo
	{
		/**
		 * A variation of using the constructor to make setting up this interface next to the interface itself
		 * look better.
		 * InterfaceInfo.define(x, y, z)
		 * export interface x {}
		 *   vs
		 * new InterfaceInfo(x, y, z)
		 * export interface x {}
		 * @param memberResolver
		 * @param typeName
		 * @param extendsNames
		 */
		public static define(memberResolver: IMemberResolver, typeName: string, extendsNames?: string[]): InterfaceInfo
		{
			return new InterfaceInfo(memberResolver, typeName, extendsNames);
		}

		constructor(memberResolver: IMemberResolver, typeName: string, extendsNames?: string[])
		{
			super(memberResolver, typeName);
			this._unresolvedExtendsNames = extendsNames || null;
			this._extends = null;
		}

		protected getMemberType() : MemberType
		{
			return MemberType.Interface;
		}

		/**
		The interfaces that were extended on this one.
		*/
		public get Extends(): InterfaceInfo[]
		{
			this.resolve();
			return this._extends;
		}
		private _extends: InterfaceInfo[];

		/**
		The MemberNames of any interface that was extended on this interface.
		When assigned, resolution is needed. When null, it is not (including it has already been done).
		*/
		private _unresolvedExtendsNames: string[];

		protected resolve() : void
		{
			super.resolve();
			if (this._unresolvedExtendsNames != null)
			{
				this._extends = [];
				for (let i in this._unresolvedExtendsNames)
					this._extends.push(<InterfaceInfo>this.getType(this._unresolvedExtendsNames[i]));
				this._unresolvedExtendsNames = null;
			}
		}

		/**
		 * Checks all inheritance chains: extends and implements
		for a matching name. Returns true if found.
		 * @param typeName
		 */
		public isAssignableFrom(typeName: string) : boolean
		{
			this.resolve();
			if (this.isExactMatch(typeName))
				return true;
			if (this._extends != null)
				for (let i = 0; i < this._extends.length; i++)
					if (this._extends[i].isAssignableFrom(typeName))	//!!RECURSION
						return true;

			return false;
		}

	}

	/**
	Delegate definition for TypeInfo.ValidateValueCallback.
	The function should evaluate the value and determine if 
	it is a type supported by this TypeInfo object.
	If not, throw an exception with a suitable message.
	*/
	export type validateValueHandler = (value: any) => void;

	/**
	Delegate definition for TypeInfo.ValueResolverHandler.
	The function should evaluate the value and return it directly
	if its the correct type, or convert it and return the type.
	This will not be called if ValidateValueCallback failed.
	*/
	export type valueResolverHandler = (value: any) => any;

	/**
	 * For any Member that is a type available at runtime: class and primitive.
	 * They must have an actual constructor function, as they will get a reference to the
	 * TypeInfo object attached to their prototype in the field '_typeInfo'.
	 * 
	 * These types can validate a value and handle conversion to the actual type
	 * through two callbacks: ValidateValueCallback and ValueResolverHandler.
	 */
	export abstract class TypeInfo extends TypeScriptTypeInfo
	{
		/**
		 * Constructur
		 * @param namespace - The full path of the containing namespace.
		 * @param constructorFunction - The constructor function with the prototype for this value holder.
		 * @param typeCheckCallback - Callback to ensure the value is supported.
		 * @param applyValueCallback - Callback to prepare the value ensuring it is the correct type.
		 */
		constructor(memberResolver: IMemberResolver, 
			namespace: string,
			constructorFunction: Function, 
			validateValueCallback?: validateValueHandler,
			valueResolverCallback?: valueResolverHandler)
		{
			super(memberResolver,  namespace + '.' + constructorFunction.name);

			if (!namespace)
				throw new ArgumentError('namespace');
			if (!constructorFunction)
				throw new ArgumentError('constructorFunction');

			this._constructorFunction = constructorFunction;
			this._namespace = namespace;

			this._validateValueCallback = _.defaultTo(validateValueCallback, null);
			this._valueResolverCallback = _.defaultTo(valueResolverCallback, null);

			this.preparePrototype(constructorFunction);
		}

		/**
		The constructor function with the prototype for this value holder.
		*/
		public get ConstructorFunction() : Function
		{
			return this._constructorFunction;
		}
		private _constructorFunction: Function;

		/**
		The full path of the containing namespace.
		*/
		public get Namespace(): string
		{
			return this._namespace;
		}
		private _namespace: string;

		/**
		The actual name of the constructorfunction for this type.
		*/
		public get TypeName()
		{
			return this.ConstructorFunction.name;
		}

		/**
		 * Only matches the exact type name or function
		 * @param typeName
		 */
		public isAssignableFrom(typeInfoSource: TypeInfoSource) : boolean
		{
			if (typeInfoSource === null)
				return false;
			if (typeof typeInfoSource === 'string')
				return this.isExactMatch(<string>typeInfoSource);
			let ti = TypeInfo.retrieveTypeInfo(typeInfoSource);
			if (!ti)
				return false;
			if (ti.ConstructorFunction)
				return ti.ConstructorFunction === this.ConstructorFunction;
			return this.isExactMatch(ti.MemberName);
		}

		/**
		 * Only matches the exact type name or function
		 * @param typeIdentifier
		 */
		public instanceOf(typeIdentifier: TypeIdentifier): boolean
		{
			if (typeof typeIdentifier === 'string')
				return this.isExactMatch(typeIdentifier);
			return this.ConstructorFunction === typeIdentifier;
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
		public typeCast<TResult>(toTypeCast: any, toType: TypeIdentifier) : TResult
		{
			if (this.isAssignableFrom(toType))
			{
	//			let temp: any = this;
				return <TResult> toTypeCast;
			}
			throw new TypeError('Cannot typecast');
		}

		/**
		Required. Callback that determines if the value is compatible with this TypeInfo.
		It should throw an exception if not.
		*/
		public get ValidateValueCallback(): validateValueHandler
		{
			return this._validateValueCallback; 
		}
		protected _validateValueCallback: validateValueHandler;


		/**
		Required. Callback that creates the actual value from the value passed into the function.
		*/
		public get ValueResolverCallback(): valueResolverHandler
		{
			return this._valueResolverCallback; 
		}
		protected _valueResolverCallback: valueResolverHandler;

		/**
		 * Prepares a value for this type. It may return the type unchanged,
		 * convert it to the expected type, or throw an exception because the value isn't supported.
		 * @param value
		 */
		public resolveValue(value: any) : any
		{
			this._validateValueCallback(value);	// may throw an exception
			return this._valueResolverCallback(value);
		}

		/**
		The value to use when clearing it to default.
		Objects usually use null. Primitives have their own values.
		*/
		public get DefaultValue(): any
		{
			return this._defaultValue;
		}
		protected _defaultValue: any = null;
	
		/**
		 * Attaches this instance to the function's prototype as "_typeInfo".
		 * Attaches wrapper functions that consume this instance on the prototype
		 * including: getTypeInfo, instanceOf, isAssignableFrom, and typeCast.
		 * Always copies every function from TypedClass as the source of that code.
		 * @param constructorFunction
		 */
		protected preparePrototype(constructorFunction: Function)
		{
			let names: string[] = Object.getOwnPropertyNames(TypedClass.prototype);
			for (let i = 0; i < names.length; i++)
			{
				let name = names[i];
				if ((constructorFunction.prototype[name] === undefined) && (name !== 'constructor')
					&& (constructorFunction.prototype[name] !== undefined))
					constructorFunction.prototype[name] = TypedClass.prototype[name];
			}
			constructorFunction.prototype[TypeInfoPropertyName] = this;
		}


		/**
		 * Retrieves the TypeInfo assigned to the function's prototype.
		 * @param source - Either a TypeInfo, a function or an object whose prototype is a function registered with a typemanager
		 */
		public static retrieveTypeInfo(source: TypeInfoSource, required?: boolean): TypeInfo
		{
			assertDefined(source, 'source');
			let info: TypeInfo = null;
			if (source === null)
				return null;
			if (source instanceof TypeInfo)
				return <TypeInfo>source;
			if (typeof source === 'string')
				throw new ArgumentError('Convert the MemberName using the appropriate TypeManager.');
			
			if (typeof source === 'function')
			{
				info = (<Function>source).prototype[TypeInfoPropertyName];
			}
			else
			{
				info = Object.getPrototypeOf(<Object>source)[TypeInfoPropertyName];
			}
			if (info)
				return <TypeInfo>info;
			if (required)
				throw new ConfigurationError('ConstructorFunction has not been registered with a TypeInfo');
			return null;
		}

		/**
		 * Returns the correct name to use for searching members, based on a TypeInfoSource.
		 * @param typeIdentifier
		 */
		public static typeIdentifierToMemberName(typeInfoSource: TypeInfoSource): string
		{
			assertDefined(typeInfoSource, 'typeIdentifier');
			if (typeInfoSource instanceof MemberInfo)
				return (<MemberInfo>typeInfoSource).MemberName;
			if (typeof typeInfoSource === 'string')
				return <string>typeInfoSource;
			let info = TypeInfo.retrieveTypeInfo(typeInfoSource);
			if (!_.isNil(info))
				return info.MemberName;
			throw new ConfigurationError('Did not register function ' + (<Function>typeInfoSource).name + ' with a TypeInfo');
		}	

	}


	/**
	 * Used to create an instance of a class registered with a ClassInfo.
	 * It's create function uses ConstructorFunction and properties defined in 
	 * subclasses as parameters for that constructor.
	 * The goal is to enclose all parameters in a single object and that object
	 * knows how to create the instance.
	 */
	export interface IClassCreator
	{
		/**
		 * Creates the instance from the constructor function
		 */
		create(): IType;
	}
	export abstract class BaseClassCreator implements IClassCreator
	{
		public constructor(constructorFunction: Function)
		{
			this._constructorFunction = constructorFunction;
		}
		protected _constructorFunction: Function;

		/**
		 * Creates the instance from the constructor function
		 */
		public create(): IType
		{
			if (this._constructorFunction)
				return this.instanceCreator(this._constructorFunction);
			throw new ConfigurationError();
		}

		/**
		 * Creates the instance.
		 */
		protected abstract instanceCreator(constructorFunction: Function): IType;
	}

	export class ParameterlessCreator extends BaseClassCreator
	{
		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>this._constructorFunction)();
		}
	}

	export class NotITypeParameterlessCreator extends BaseClassCreator
	{
		protected instanceCreator(constructorFunction: Function): IType
		{
			return ClassInfo.toIType(new (<any>this._constructorFunction)());
		}
	}

	///**
	//Delegate for ClassInfo.CreatorCallback.
	//*/
	//export type creatorHandler = (parameters?: any[])=> IType;

	/**
	 * Describes a class to the TypeManager.
	 * To support type searches based on interfaces,
	 * be sure to register the types of interfaces and parent class.
	 */
	export class ClassInfo extends TypeInfo
	{
		/**
		 * A variation of using the constructor to make setting up this class next to the class itself
		 * look better.
		 * ClassInfo.define(x, y, z)
		 * export class x {}
		 *   vs
		 * new ClassInfo(x, y, z)
		 * export class x {}
		 * @param memberResolver
		 * @param typeName
		 * @param extendsNames
		 */
		public static define(
			namespace: string,
			constructorFunction: Function, 
			extendsClassNamespace: string,
			interfaceNames?: string[], creatorClass?: Function): ClassInfo
		{
			return new ClassInfo(MemberResolver.Default, namespace, constructorFunction, extendsClassNamespace, interfaceNames, creatorClass);
		}

		/**
		 * Constructor
		 * @param namespace - The full path of the containing namespace.
		 * @param constructorFunction - The constructor function with the prototype for this value holder.
		 * @param extendsClassNamespace - The namespace where the extends class resides. If null and there is 
		   an ancestor, it uses the namespace parameter value.
		 * @param interfaceNames
		 * @param classCreator -
				A class that implements IClassCreator, used to create instances of the constructorFunction
		        with the correct parameters. Required on non-abstract classes. Must be null on abstract classes.

		 */
		constructor(memberResolver: IMemberResolver, 
			namespace: string,
			constructorFunction: Function, 
			extendsClassNamespace: string,
			interfaceNames?: string[], classCreator?: Function)
		{
			super(memberResolver, namespace, constructorFunction, null, null);

			this._unresolvedExtendsName = null;
			let parentName = Object.getPrototypeOf(constructorFunction).name; // /\[object ([\w\d\_]+)\]/.exec(constructorFunction.prototype.toString())[1];
			if (parentName && (parentName !== 'Object'))
			{
				if (!extendsClassNamespace)
					extendsClassNamespace = namespace;
				this._unresolvedExtendsName = extendsClassNamespace + '.' + parentName;
			}
			this._unresolvedInterfaceNames = interfaceNames || null;
			this._classCreator = classCreator || null;
			this._extends = null;
			this._interfaces = null;
			this._validateValueCallback = this.ValidateValue;
			this._valueResolverCallback = this.ValueResolver;
			this._defaultValue = null;
		}

		protected getMemberType() : MemberType
		{
			return MemberType.Class;
		}

		/**
		When true, this is an abstract class definition. 
		It does not have a CreatorCallback.
		*/
		public get Abstract(): boolean
		{
			return this.ClassCreator === null;
		}

		/**
		Member from which this extends.
		*/
		public get Extends(): ClassInfo
		{
			this.resolve();
			return this._extends;
		}
		private _extends: ClassInfo;

		/**
		The name to search in the factory to resolve the Extends object.
		When assigned, resolution is needed. When null, it is not (including it has already been done).
		*/
		private _unresolvedExtendsName: string;

		/**
		The interfaces that were implemented on this class.
		*/
		public get Interfaces(): InterfaceInfo[]
		{
			this.resolve();
			return this._interfaces;
		}
		private _interfaces: InterfaceInfo[];

		/**
		The MemberNames of any interface that was implemented on this class.
		When assigned, resolution is needed. When null, it is not (including it has already been done).
		*/
		private _unresolvedInterfaceNames: string[];

		protected resolve() : void
		{
			super.resolve();
			if (this._unresolvedExtendsName != null)
			{
				this._extends = <ClassInfo>this.getType(this._unresolvedExtendsName, MemberType.Class);
			}
			if (this._unresolvedInterfaceNames != null)
			{
				this._interfaces = [];
				for (let i in this._unresolvedInterfaceNames)
					this._interfaces.push(
						<InterfaceInfo>this.getType(this._unresolvedInterfaceNames[i], MemberType.Interface));
				this._unresolvedInterfaceNames = null;
			}
		}

		/**
		 * Checks all inheritance chains: extends and implements
		 * for a matching name. Returns true if found.
		 * @param typeInfoSource - name or constructor function to check.
		 */
		public isAssignableFrom(typeInfoSource: TypeInfoSource) : boolean
		{
			this.resolve();
			let typeName = TypeInfo.typeIdentifierToMemberName(typeInfoSource);
			if (this.isExactMatch(typeName))
				return true;
			if (this._interfaces != null)
				for (let i = 0; i < this._interfaces.length; i++)
					if (this._interfaces[i].isAssignableFrom(typeName))	//!!RECURSION
						return true;
			if (this._extends)
				return this._extends.isAssignableFrom(typeName);
			return false;
		}

		/**
		 * Determines if the TypeIdentifier is a direct match or
		 * an ancestor of another class. It does not check interfaces.
		 * @param typeIdentifier - name or constructor function to check.
		 * @returns true when typename is a match.
		 */
		public instanceOf(typeIdentifier: TypeIdentifier) : boolean
		{
			this.resolve();

			let typeName = TypeInfo.typeIdentifierToMemberName(typeIdentifier);
			if (this.isExactMatch(typeName))
				return true;

			if (this._extends && this._extends.instanceOf(typeName))
				return true;
			return false;
		}


		/**
		Defines the creator class function for library creation.
		When null, this is abstract class.
		All functions are expected to be based on BaseClassCreator
		and to take only one parameter, the constructor function of the instance to create.
		*/
		public get ClassCreator(): Function
		{
			return this._classCreator;
		}
		private _classCreator: Function;

		/**
		 * Creates an instance of the ClassCreator, attached to the constructor function.
		 */
		public makeClassCreatorInstance(): IClassCreator
		{
			if (this.Abstract)
				throw new NotSupportedError(`Cannot create an abstract class from ${this.MemberName}.`);
			return new (<any>this.ClassCreator)(this.ConstructorFunction);
		}

		/**
		Value of null and object are supported. undefined and other values cause an exception.
		*/
		public ValidateValue(value: any): void
		{
			if (value === undefined)
				throw new MemberInfoValidationError('Undefined not valid');
			if (typeof value !== 'object')
				throw new MemberInfoValidationError(typeof value + ' is not supported');
			//!!!PENDING Need a way to double check the value is the correct class.
			// For example, keep the type constructor as a field and use instanceof.
		}

		/**
		Returns the value verbatim.
		*/
		public ValueResolver(value: any): any
		{
			return value;
		}

		/**
		 * Utility to convert any object that does not implement IType into an IType look-alike.
		 * Generally used in the ClassInfo.creatorCallback to convert non-IType instances.
		 * @param obj
		 */
		public static toIType(obj: any): IType
		{
			let typedClass: any = obj;
			let names: string[] = Object.getOwnPropertyNames(TypedClass.prototype);
			for (let i = 0; i < names.length; i++)
			{
				let name = names[i];
				if ((typedClass[name] === undefined) && (name !== 'constructor'))
					typedClass[name] = TypedClass.prototype[name];
			}
			typedClass[TypeInfoPropertyName] = this;
			return <IType>typedClass;
		}

//#region Properties
/**
	Each class may have one or more properties. TypeScript does not expose the types of those properties
	at runtime. If you want to know details available from PropertyInfo objects, like the type,
	create PropertyInfo objects and attach them to the class associated with them.
	The PropertyInfo constructor automatically calls attachPropertyInfo.
*/
		/**
		Storage for properties associated with this class.
		*/
		protected _properties: List<PropertyInfo> = new List<PropertyInfo>();

		/**
		 * Adds an item to the Properties list.
		 * This is called automatically by the PropertyInfo constructor.
		 * @param propertyInfo
		 */
		public attachPropertyInfo(propertyInfo: PropertyInfo) : void
		{
			if (!propertyInfo)
				throw new ArgumentError("propertyInfo");
			this._properties.add(propertyInfo);	// may cause duplicates
		}

		/**
		 * Returns the list of Properties.
		 */
		public getProperties(): List<PropertyInfo>
		{
			this.resolve();
			if (this.Extends)
			{
				let combined = new List<PropertyInfo>();
				let current = <ClassInfo>this;
				while (current)
				{
					combined.addRange(current.getLocalProperties());
					current = current.Extends;
				}
				return combined;
			}
			else
				return this._properties;
		}

		/**
		 * Only the properties directly added to this class.
		 * No properties of ancestors.
		 */
		protected getLocalProperties(): List<PropertyInfo>
		{
			return this._properties;
		}

		/**
		 * Returns the propertyInfo matching the property name supplied.
		 * @param name
		 * @param required - When true, throw an error if not found.
		 * @returns the PropertyInfo or null if not found.
		 */
		public getProperty(name: string, required?: boolean): PropertyInfo
		{
			let result = this._properties.first((item) => item.MemberName === name);
			if (result)
				return result;
			this.resolve();
			if (this.Extends)
			{
				return this.Extends.getProperty(name, required);
			}
			if (required)
				throw new Error(`Property name ${name} is not found.`);
			return null;
		}
//#endregion
	}


	/**
	 * For primitive types, which are types that cannot be instantiated
	 * or if instantiatable, do not implement IType.
	 * It requires two callbacks:
	 * - TypeCheckCallback - confirms the value passed is supported
	 * - ApplyValueCallback - Passed in a value. It returns the value 
	     corrected for the given type. For example, a number will
	     return verbatim, while if it handles a Date object,
	     it may convert a string into the Date object.
	 */
	export class PrimitiveInfo extends TypeInfo
	{
		/**
		 * Constructur
		 * @param typeName - The unique name for this Primitive used in searching TypeManager.
		 * @param typeCheckCallback - Callback to ensure the value is supported.
		 * @param applyValueCallback - Callback to prepare the value ensuring it is the correct type.
		 * @param defaultValue - 
		 */
		constructor(memberResolver: IMemberResolver, 
			constructorFunction: Function, 
			validateValueCallback : validateValueHandler,
			valueResolverCallback: valueResolverHandler,
			defaultValue: any)
		{
			super(memberResolver, PrimitiveInfoNamespace, constructorFunction, validateValueCallback, valueResolverCallback);
			if (!validateValueCallback)
				throw new ArgumentError('validateValueCallback required');
			if (!valueResolverCallback)
				throw new ArgumentError('valueResolverallback required');
			this._defaultValue = defaultValue;

		}

		protected getMemberType() : MemberType
		{
			return MemberType.Primitive;
		}

		protected resolve() : void
		{
		}


	}

	/**
	 * For Properties on classes.
	 * These objects do not get registered with a MemberResolver. 
	 * Instead, they are local to each ClassInfo and available through its getProperties() and getProperty(name) functions.
	 */
	export class PropertyInfo extends MemberInfo
	{
		/**
		 * A variation of using the constructor to make setting up this interface next to the interface itself
		 * look better.
		 * PropertyInfo.define(model, "name", type)
		 * @param memberResolver
		 * @param typeName
		 * @param extendsNames
		 */
		public static define(modelFunction: Function, propertyName: string, propertyTypeIdentifier: Function): PropertyInfo
		{
			return new PropertyInfo(modelFunction, propertyName, propertyTypeIdentifier);
		}

		constructor(modelFunction: Function, propertyName: string, propertyTypeIdentifier: Function)
		{
			super(TypeInfo.retrieveTypeInfo(modelFunction).MemberResolver, propertyName);
			if (!propertyTypeIdentifier)
				throw new ArgumentError();
			this._propertyTypeInfo = TypeInfo.retrieveTypeInfo(propertyTypeIdentifier, true);

			this._entityTypeInfo = <ClassInfo>TypeInfo.retrieveTypeInfo(modelFunction);
			this._entityTypeInfo.attachPropertyInfo(this);

		}

		protected getMemberType() : MemberType
		{
			return MemberType.Property;
		}

		/**
		The Info on the property's type. 
		*/
		public get PropertyTypeInfo(): TypeInfo
		{
			return this._propertyTypeInfo;
		}
		private _propertyTypeInfo: TypeInfo;

		/**
		The Entity that owns this property.
		*/
		public get EntityTypeInfo(): ClassInfo
		{
			return this._entityTypeInfo;
		}
		private _entityTypeInfo: ClassInfo;
	}

}