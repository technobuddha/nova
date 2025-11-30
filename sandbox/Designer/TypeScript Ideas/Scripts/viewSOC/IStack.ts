/// <reference path="Declarations.ts" />
namespace viewSOC
{
	export const InterfaceID_IStack_Of_T = "IStack_Of_T";

	/**
	A stack of T.

	A quick way to implement this interface is to apply it and use the Stack class.
	It supplies all of the code needed. You just declare stubs for all members
	required by IStack and call mixin_Stack(myinstance) after creating your instance.
	*/
	export interface IStack<T>
	{
		/**
		 * Exposes the raw stack. Consider calling first or forEach functions instead.
		 */
		getArray(): Array<T>;

		/**
		 * Pushes a new factory onto the stack
		 * @param factory
		 */
		push(factory: T): void;

		/**
		 * Pops and returns a factory from the stack.
		 * If the stack is emtpy, it returns null.
		 */
		pop() : T;

		/**
		* Returns the number of items in the stack
		*/
		count(): number;

		/**
		 * Returns the top item on the stack (most recent added).
		 * If the stack is empty, it returns null.
		 */
		peek(): T;

		/**
		Empties the stack, returning nothing.
		*/
		clear() : void;

		/**
		 * Calls the function for each item in the stack until one returns a non-null value.
		 * Returns that value or null if no match.
		 * Follows the stack from most recent to oldest.
		 */
		firstNonNull(fn: (item: T) => any) : any;

		/**
		 * Calls the function for each item in the stack until one returns true.
		 * Returns the one found or null if no match.
		 * Follows the stack from most recent to oldest.
		 */
		first(fn: (item: T) => boolean) : T;
		/**
		 * Calls the function for each item in the stack.
		 * Follows the stack from most recent to oldest.
		 */
		forEach(fn: (item: T) => void) : any;

	}
/* This is registered in the TypeManager constructor to avoid this code
	executing before the TypeManager itself is created.
	InterfaceInfo.define(null, InterfaceID_IStack_Of_T)
*/
	/**
	 * A complete implementation of IStack.
	 * Can be used as a mixin with mixin_Stack function.
	 */
	export class Stack<T> implements IStack<T>
	{
		/**
		Storage for IdentityFactory objects.
		*/
		private _array: Array<T> = new Array<T>();

		/**
		 * Exposes the raw stack. Consider calling first or forEach functions instead.
		 */
		public getArray(): Array<T>
		{
			if (_.isNil(this._array))
				this._array = new Array<T>();
			return this._array;
		}

		/**
		 * Pushes a new factory onto the stack
		 * @param factory
		 */
		public push(factory: T): void
		{
			if (factory)
				this.getArray().push(factory);
			else
				throw new ArgumentError();
		}

		/**
		 * Pops and returns a factory from the stack.
		 * If the stack is emtpy, it returns null.
		 */
		public pop() : T
		{
			if (this.getArray().length > 0)
				return this.getArray().pop();
			return null;
		}

		/**
		* Returns the number of items in the stack
		*/
		public count(): number
		{
			return this.getArray().length;
		}

		/**
		 * Returns the top item on the stack (most recent added).
		 * If the stack is empty, it returns null.
		 */
		public peek(): T
		{
			let stack = this.getArray();
			if (stack.length > 0)
				return stack[stack.length - 1];
			return null;
		}

		/**
		Empties the stack, returning nothing.
		*/
		public clear() : void
		{
			this.getArray().length = 0;
		}

		/**
		 * Calls the function for each item in the stack until one returns a non-null value.
		 * Returns that value or null if no match.
		 * Follows the stack from most recent to oldest.
		 */
		public firstNonNull(fn: (item: T) => any) : any
		{
			let stack = this.getArray();
			for (let i = stack.length - 1; i >= 0; i--)
			{
				let result = fn(stack[i]);
				if (!_.isNil(result))
					return result;
			}
			return null;
		} 

		/**
		 * Calls the function for each item in the stack until one returns true.
		 * Returns that item or null if no match.
		 * Follows the stack from most recent to oldest.
		 */
		public first(fn: (item: T) => boolean) : T
		{
			let stack = this.getArray();
			for (let i = stack.length - 1; i >= 0; i--)
			{
				let result = fn(stack[i]);
				if (result)
					return stack[i];
			}
			return null;
		} 


		/**
		 * Calls the function for each item in the stack.
		 * Follows the stack from most recent to oldest.
		 */
		public forEach(fn: (item: T) => void) : any
		{
			let stack = this.getArray();
			for (let i = stack.length - 1; i >= 0; i--)
			{
				fn(stack[i]);
			}
			return null;
		}

		/**
		 * Utility for IClone.CopyFrom to use.
		 * @param source
		 */
		public stack_CopyFrom(source: IStack<T>) : void
		{
			let sourceStack = source.getArray();
			let destStack = this.getArray();
			for (let i = 0; i < sourceStack.length; i++)
			{
				destStack.push(sourceStack[i]);
			}
		}

	}
/* This is registered in the TypeManager constructor to avoid this code
	executing before the TypeManager itself is created.
	ClassInfo.define('viewSOC', Stack, null, [InterfaceID_IStack_Of_T], NotITypeParameterlessCreator);
*/

//#region mixins
	/**
		* To add code for all IStack functions to your class,
	    * 1. Implement IStack<T>
	    * 2. Add compatible dummy members as shown here.
	//#region mixin from mixin_Stack replaces these
		public getArray(): Array<T> { return null; }
		public push(factory: T): void {}
		public pop() : T { return null; }
		public peek(): T { return null; }
		public count(): number { return null; }
		public clear(): void {}
		public first(fn: (item: T) => boolean) : T { return null; }
		public forEach(fn: (item: T) => void) : any { return null; }
		public firstNonNull(fn: (item: T) => any) : any { return null; }
	//#endregion
	    * 3. Pass in your constructor function into this function. 
	@toModify - the constructor (class name as a type) that will have its members replaced.
	*/
	export function mixin_Stack(toModify: Function): void
	{
		applyMixins(toModify.prototype, [Stack.prototype]);
	}
//#endregion mixins
}