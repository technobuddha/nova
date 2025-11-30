/// <reference path="../../Types/lodash/lodash.d.ts" />
/// <reference path="../../Types/technobuddha/technobuddha.d.ts" />
/// <reference path="../../Types/eliza.d.ts" />

namespace viewSOC
{
	export const Namespace_viewSOC = 'viewSOC';

/**
 * Error object for when code is not implemented
 */
	export class NotImplementedError extends Error
	{
	}

	export class NotSupportedError extends Error
	{
	}

	export class ArgumentError extends Error
	{
	}

	/**
	 * Failure to configure something led to this.
	 */
	export class ConfigurationError extends Error
	{
	}

		/**
		 * Copies all members of the immediate prototype from mixme into derivedCtor.
		 * Utility to perform a mixin operation that overwrites fields
		 * already defined on toModify because those fields are stubs
		 * and mixme is the actual code.
	     * https://www.typescriptlang.org/docs/handbook/mixins.html
		 * It always applies changes to prototypes. So you only have
	     * to call this once, globally, to a new instance of the object you want to mixin.
	     * However, if your mixme class inherits and its ancestor has to contribute,
	     * you must call applyMixins for that ancestor too, perhaps in a
	     * @example
		 * export class MyClass implements IList<T>
	     * { 
		 *    dummy members from IList are here 
	     * }
	     * applyMixins(Object.getPrototypeOf(MyClass), [Object.getPrototypeOf(MixinSourceClass)]);
		 * @param toModifyPrototype - the prototype of a class that will get its functions overwritten.
		 * @param mixmePrototypes - prototypes from a list of sources of functions.
		 */
	export function applyMixins(toModifyPrototype: any, mixmePrototypes: any[]) 
	{
//		let toModifyPrototype = Object.getPrototypeOf(toModify);
		mixmePrototypes.forEach(mixMePrototype => 
		{
//			let mixMePrototype = Object.getPrototypeOf(mixme);
			Object.getOwnPropertyNames(mixMePrototype).forEach(name => 
			{
				if (name !== 'constructor')
					toModifyPrototype[name] = mixMePrototype[name];
			});
		});
	}

	/**
		* Utility to throw an exception if the value is undefined.
		* @param val
		* @param usage
		*/
	export function assertDefined(val: any, usage: string)
	{
		if (val === undefined)
			throw new ConfigurationError(`The ${val} is undefined. Check that the source file for the type has loaded.`);
	}


}