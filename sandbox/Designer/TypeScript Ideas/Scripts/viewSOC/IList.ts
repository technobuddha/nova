/// <reference path="Declarations.ts" />

namespace viewSOC
{
	export const InterfaceID_IList_Of_T = "IList_Of_T";

	/**
	A list of T.

	A quick way to implement this interface is to apply it and use the List class.
	It supplies all of the code needed. You just declare stubs for all members
	required by IList and call mixin_List(myinstance) after creating your instance.
	*/
	export interface IList<T>
	{
		/**
		This is a method instead of a property to allow a subclass 
		to give a more definitive name as a property. 
		*/
		getArray(): Array<T>;

		/**
		Number of items in the list.
		*/
		count(): number;

		/**
		Adds a Node to the children.
		*/
		add(item: T) : void;

		/**
		 * Adds all items in the supplied list or array.
		 * @param items
		 */
		addRange(items: IList<T>|Array<T>): void;

		/**
		Removes a Node from the collection.
		*/
		remove(item: T) : void;

		/**
		Finds the item in the collection.
		@returns the index, starting at 0 or -1 if not found.
		*/
		indexOf(item: T) : number;

		/**
		Returns the item at the index given.
		*/
		at(index: number): T;

		/**
		 * Empties the list.
		 */
		clear();

		/**
		Enumerates through the list.
		*/
		forEach(iterator: (item: T) => void) : void;

		/**
		Enumerators through the list, returning the first
		that returns true. If none return true, it returns null.
		*/
		first(iterator: (item: T) => boolean): T // | null
	}
/* This is registered in the TypeManager constructor to avoid this code
	executing before the TypeManager itself is created.
	InterfaceInfo.define(null, InterfaceID_IList_Of_T)
*/
	/**
	 * A complete implementation of IList.
	 * Can be used as a mixin with mixin_List function.
	 */
	export class List<T> implements IList<T>
	{
		/**
		This is a method instead of a property to allow a subclass 
		to give a more definitive name as a property. 
		*/
		public getArray(): Array<T>
		{
			if (_.isNil(this._array))
				this._array = new Array<T>();
			return this._array;
		}

		private _array: Array<T> = null;

		/**
		Number of items in the list.
		*/
		public count(): number
		{
			return this.getArray().length;
		}

		/**
		Adds a Node to the children.
		*/
		public add(item: T) : void
		{
			this.getArray().push(item);
		}

		/**
		 * Adds all items in the supplied list or array.
		 * @param items
		 */
		public addRange(items: IList<T>|Array<T>): void
		{
			if (items instanceof Array)
			{
				for (let i = 0; i < (<Array<T>>items).length; i++)
					this.add((<Array<T>>items)[i]);
			}
			else
			{
				for (let i = 0; i < (<IList<T>>items).count(); i++)
					this.add((<IList<T>>items).at(i));
			}
		}

		/**
		Removes a Node from the collection.
		*/
		public remove(item: T) : void
		{
			let index = this.indexOf(item);
			if (index >= 0)
			{
				this.getArray().splice(index, 1);
			}
		}

		/**
		Finds the item in the collection.
		@returns the index, starting at 0 or -1 if not found.
		*/
		public indexOf(item: T): number
		{
			let list = this.getArray();
			for (let i = 0; i < list.length; i++)
			{
				if (list[i] === item)
					return i;
			}
			return -1;
		}

		/**
		Returns the item at the index given.
		*/
		public at(index: number): T
		{
			let list = this.getArray();
			if (index < 0 || index >= list.length)
				throw new RangeError();
			return list[index];
		}

		/**
		 * Empties the list.
		 */
		public clear()
		{
			this.getArray().length = 0;
		}

		/**
		Enumerates through the list.
		*/
		public forEach(iterator: (item: T) => void)
		{
			let list = this.getArray();
			for (let i = 0; i < list.length; i++)
			{
				iterator(list[i]);
			}
		}

		/**
		Enumerators through the list, returning the first
		that returns true. If none return true, it returns null.
		*/
		public first(iterator: (item: T) => boolean): T // | null
		{
			let list = this.getArray();
			for (let i = 0; i < list.length; i++)
			{
				if (iterator(list[i]))
					return list[i];
			}
			return null;
		}

		/**
		 * Utility for IClone.CopyFrom to use.
		 * @param source
		 */
		public list_CopyFrom(source: IList<T>)
		{
			source.forEach((item)=> this.add(item));
		}

	}
/* This is registered in the TypeManager constructor to avoid this code
	executing before the TypeManager itself is created.
	ClassInfo.define('viewSOC', List , null, [InterfaceID_IList_Of_T], NotITypeParameterlessCreator);
*/

//#region mixins
	/**
		* To add code for all IList functions to your class,
	    * 1. Implement IList<T>
	    * 2. Add compatible dummy members as shown here.
		//#region mixin from mixin_List replaces these
				public getArray(): Array<T> { return null; }
				public count(): number {return 0;}
				public add(item: T) : void  { }
				public remove(item: T) : void { } 
				public indexOf(item: T) : number  { return null; }
				public at(index: number): T  { return null; }
				public clear() { }
				public forEach(iterator: (item) => void) : void { }
				public first(iterator: (item) => boolean): T  { return null; }
		//#endregion
	    * 3. Pass in your constructor function into this function. 
	@toModify - the constructor (class name as a type) that will have its members replaced.
	*/
	export function mixin_List(toModify: Function): void
	{
		applyMixins(toModify.prototype, [List.prototype]);
	}
//#endregion mixins
}