/// <reference path="Declarations.ts" />
namespace viewSOC
{
	/**
	 * The type name associated with the IClone interface.
	 */
	export const InterfaceID_IClone_Of_T = "IClone";


	/**
	* Defines a pattern for cloning objects
	*/
	export interface IClone<T>
	{
		/**
		Creates and returns a new instance of this instance, with
		all shallow properties copied. The implementation can decide if
		deep copying is needed too, but should document that.
		*/
		clone(): T;

		/**
		Creates and returns a new instance of this type, but with only
		the constructor invoked. clone() generally calls this and passes
		its result to copyFrom()
		*/
		newInstance(): T;

		/**
		Lets the instance copy values from the source. It is up to the 
		implementation determine if it does a shallow or deep copy,
		and if decision varies per property.
		*/
		copyFrom(source: T);
	}
/* This is registered in the TypeManager constructor to avoid this code
	executing before the TypeManager itself is created.
	InterfaceInfo.define(null, InterfaceID_IClone_Of_T);
*/
}