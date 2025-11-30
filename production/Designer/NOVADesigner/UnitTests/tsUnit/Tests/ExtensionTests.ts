/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
namespace tsUnit
{
	export namespace Tests
	{
		class ForTestingIsClass
		{
		}
		class ForTestingIsClass2
		{
		}

		export class ExtensionTests extends tsUnit.TestClass 
		{
			public isNull_Null_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNull(null, 'message'); });
			}
			public isNull_Undefined_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNull(undefined, 'message'); });
			}
			public isNull_Zero_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNull(0, 'message'); });
			}
			public isNull_False_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNull(false, 'message'); });
			}
			public isNull_EmptyString_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNull('', 'message'); });
			}

			public isNotNull_Null_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNotNull(null, 'message'); });
			}
			public isNotNull_Undefined_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotNull(undefined, 'message'); });
			}
			public isNotNull_Zero_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotNull(0, 'message'); });
			}
			public isNotNull_False_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotNull(false, 'message'); });
			}
			public isNotNull_EmptyString_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotNull('', 'message'); });
			}

			public isUndefined_Null_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isUndefined(null, 'message'); });
			}
			public isUndefined_Undefined_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isUndefined(undefined, 'message'); });
			}
			public isUndefined_Zero_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isUndefined(0, 'message'); });
			}
			public isUndefined_False_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isUndefined(false, 'message'); });
			}
			public isUndefined_EmptyString_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isUndefined('', 'message'); });
			}

			public isNotUndefined_Null_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotUndefined(null, 'message'); });
			}
			public isNotUndefined_Undefined_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNotUndefined(undefined, 'message'); });
			}
			public isNotUndefined_Zero_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotUndefined(0, 'message'); });
			}
			public isNotUndefined_False_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotUndefined(false, 'message'); });
			}
			public isNotUndefined_EmptyString_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotUndefined('', 'message'); });
			}

			public isNullOrUndefined_Null_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNullOrUndefined(null, 'message'); });
			}
			public isNullOrUndefined_Undefined_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNullOrUndefined(undefined, 'message'); });
			}
			public isNullOrUndefined_Zero_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNullOrUndefined(0, 'message'); });
			}
			public isNullOrUndefined_False_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNullOrUndefined(false, 'message'); });
			}
			public isNullOrUndefined_EmptyString_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNullOrUndefined('', 'message'); });
			}

			public isNotNullOrUndefined_Null_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNotNullOrUndefined(null, 'message'); });
			}
			public isNotNullOrUndefined_Undefined_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.throws(()=> { testItem.isNotNullOrUndefined(undefined, 'message'); });
			}
			public isNotNullOrUndefined_Zero_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotNullOrUndefined(0, 'message'); });
			}
			public isNotNullOrUndefined_False_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotNullOrUndefined(false, 'message'); });
			}
			public isNotNullOrUndefined_EmptyString_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				this.doesNotThrow(()=> { testItem.isNotNullOrUndefined('', 'message'); });
			}

			public isClass_SameClass_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = new ForTestingIsClass();
				this.doesNotThrow(()=> { testItem.isClass(myInstance, ForTestingIsClass, 'message'); });
			}

			public isClass_DifferentClass_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = new ForTestingIsClass();
				this.throws(()=> { testItem.isClass(myInstance, ForTestingIsClass2, 'message'); });
			}

			public isClass_NotAClass_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = 0;
				this.throws(()=> { testItem.isClass(myInstance, ForTestingIsClass, 'message'); });
			}

			public isArray_Literal_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = [];
				this.doesNotThrow(()=> { testItem.isArray(myInstance, 'message'); });
			}

			public isArray_ObjectDeclaration_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = new Array<string>();
				this.doesNotThrow(()=> { testItem.isArray(myInstance, 'message'); });
			}

			public isArray_Object_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = {};
				this.throws(()=> { testItem.isArray(myInstance, 'message'); });
			}
			public isArray_Function_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = ()=> { return true };
				this.throws(()=> { testItem.isArray(myInstance, 'message'); });
			}

			public isArray_Null_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = null;
				this.throws(()=> { testItem.isArray(myInstance, 'message'); });
			}
			public isArray_String_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = '';
				this.throws(()=> { testItem.isArray(myInstance, 'message'); });
			}

			public isArrayWithLength_Empty_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = [];
				this.doesNotThrow(()=> { testItem.isArrayWithLength(myInstance, 0, 'message'); });
			}
			public isArrayWithLength_Two_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = [1, 2];
				this.doesNotThrow(()=> { testItem.isArrayWithLength(myInstance, 2, 'message'); });
			}

			public isArrayWithLength_Empty_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = [];
				this.throws(()=> { testItem.isArrayWithLength(myInstance, 1, 'message'); });
			}
			public isArrayWithLength_Two_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = [1,2];
				this.throws(()=> { testItem.isArrayWithLength(myInstance, 1, 'message'); });
			}
			public isArrayWithLength_String_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = '';
				this.throws(()=> { testItem.isArrayWithLength(myInstance, 0, 'message'); });
			}
			public isArrayWithLength_Null_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = 'null';
				this.throws(()=> { testItem.isArrayWithLength(myInstance, 0, 'message'); });
			}
			public isFunction_Function_Success()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = ()=> { return true };
				this.doesNotThrow(()=> { testItem.isFunction(myInstance, 'message'); });
			}
			public isFunction_Object_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = {};
				this.throws(()=> { testItem.isFunction(myInstance, 'message'); });
			}

			public isFunction_Null_Fail()
			{
				let testItem = new tsUnit.TestClassExtended();
				let myInstance = null;
				this.throws(()=> { testItem.isFunction(myInstance, 'message'); });
			}

		}
	}
}