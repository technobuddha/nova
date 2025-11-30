/// <reference path="tsUnit_ES6_Custom.ts" />
/**
 * Eliza extensions to give the TSUnit some additional functions 
	and to make the API a bit more like qunit.
 */
namespace tsUnit
{
		interface IArray
		{
			length: number;
		}

	export class AssertError extends Error
	{
	}

	export class TestClassExtended extends TestClass 
	{
		/**
		 * Actual must exactly match null
		 * @param actual
		 * @param message
		 */
		public isNull(actual: any, message?: string)
		{
			if (actual !== null)
				this.throwError('isNull', actual, message);
		}

		/**
		 * Actual must not exactly match null
		 * @param actual
		 * @param message
		 */
		public isNotNull(actual: any, message?: string)
		{
			if (actual === null)
				this.throwError('isNotNull', actual, message);
		}

		/**
		 * Actual must exactly match undefined
		 * @param actual
		 * @param message
		 */
		public isUndefined(actual: any, message?: string)
		{
			if (actual !== undefined)
				this.throwError('isUndefined', actual, message);
		}

		/**
		 * Actual must not exactly match null
		 * @param actual
		 * @param message
		 */
		public isNotUndefined(actual: any, message?: string)
		{
			if (actual === undefined)
				this.throwError('isNotUndefined', actual, message);
		}
		/**
		 * Actual must exactly match null or undefined
		 * @param actual
		 * @param message
		 */
		public isNullOrUndefined(actual: any, message?: string)
		{
			if ((actual !== null) && (actual !== undefined))
				this.throwError('isNullOrUndefined', actual, message);
		}

		/**
		 * Actual must not exactly match null or undefined
		 * @param actual
		 * @param message
		 */
		public isNotNullOrUndefined(actual: any, message?: string)
		{
			if ((actual === null) || (actual === undefined))
				this.throwError('isNotNullOrUndefined', actual, message);
		}

		/**
		 * Determines if the item is an object that represents a class
		 * matching the function supplied.
		 * @param actual
		 * @param expectedConstructor
		 * @param message
		 */
		public isClass(actual: any, expectedConstructor: Function, message?: string)
		{
			if (typeof(actual) !== 'object')
				this.throwError('isClass', actual, message);
			let o = <Object> actual;
			if (o.constructor.name !== expectedConstructor.name)
				this.throwError('isClass', actual, message);
		}

		/**
		 * Determines if the type is an array
		 * @param actual
		 * @param message
		 */
		public isArray(actual: any, message?: string)
		{
			if (typeof(actual) !== 'object')
				this.throwError('isArray', actual, message);
			if (Object.prototype.toString.call(actual) !== '[object Array]')
				this.throwError('isArray', actual, message);
		}

		/**
		 * Determines if the type is an array with a specific length
		 * @param actual
		 * @param length
		 * @param message
		 */
		public isArrayWithLength(actual: any, length: number, message?: string)
		{
			this.isArray(actual, message);
			if ((<IArray>actual).length !== length)
				this.throwError('isArray', actual, message);
		}

		/**
		 * Determines if the type is a function
		 * @param actual
		 * @param message
		 */
		public isFunction(actual: any, message?: string)
		{
			if (typeof(actual) !== 'function')
				this.throwError('isFunction', actual, message);
		}

// --- SUPPORT TOOLS ------------------------------------

		private throwError(callerName: string, actual: any, message?: string)
		{
			throw this.getError2(callerName + ' failed when given ' + 
				this.printVariable2(actual), message);
		}

		private getError2(resultMessage: string, message: string = '')
		{
			if (message)
			{
				return new AssertError(resultMessage + '. ' + message);
			}

			return new AssertError(resultMessage);
		}

		private static getNameOfClass2(inputClass: {})
		{
			// see: https://www.stevefenton.co.uk/Content/Blog/Date/201304/Blog/Obtaining-A-Class-Name-At-Runtime-In-TypeScript/
			var funcNameRegex = /function (.{1,})\(/;
			var results = (funcNameRegex).exec((<any>inputClass).constructor.toString());
			return (results && results.length > 1) ? results[1] : '';
		}

		private printVariable2(variable: any)
		{
			if (variable === null)
			{
				return '"null"';
			}

			if (typeof variable === 'object')
			{
				return '{object: ' + TestClassExtended.getNameOfClass2(variable) + '}';
			}

			return '{' + (typeof variable) + '} "' + variable + '"';
		}
	}

}