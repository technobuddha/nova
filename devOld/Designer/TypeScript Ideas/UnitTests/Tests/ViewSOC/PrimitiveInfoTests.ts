/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../Mocks/MockMemberResolver.ts" />

namespace Tests
{

	export namespace PrimitiveInfoTests
	{
		export class TestCases extends tsUnit.TestClassExtended {


			public constructor_valid() 
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.PrimitiveInfo(resolver, Number,
					(value: any) => {},
					(value: any) => value, 0);
				this.areIdentical(testItem.MemberName, viewSOC.PrimitiveInfoNamespace + '.' + Number.name);
				this.areIdentical(testItem.MemberType, viewSOC.MemberType.Primitive);
				let typedInfo = <viewSOC.PrimitiveInfo>testItem;
				this.isNotNull(typedInfo.ValidateValueCallback);
				this.isNotNull(typedInfo.ValueResolverCallback);
				this.areIdentical(typedInfo.DefaultValue, 0);
			}

			public isAssignableFrom_Success()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.PrimitiveInfo(resolver, Number,
					(value: any) => {},
					(value: any) => value, 0);
				this.isTrue(testItem.isAssignableFrom(Number));
			}

			public isAssignableFrom_AsMemberName_Success()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.PrimitiveInfo(resolver, Number,
					(value: any) => {},
					(value: any) => value, 0);
				this.isTrue(testItem.isAssignableFrom(viewSOC.PrimitiveInfoNamespace + '.' + Number.name));
			}

			public isAssignableFrom_Fail()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.PrimitiveInfo(resolver, Number,
					(value: any) => {},
					(value: any) => value, 0);
				this.isFalse(testItem.isAssignableFrom(Boolean));
			}

			public isAssignableFrom_UsingClass_Fail()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.PrimitiveInfo(resolver, Number,
					(value: any) => {},
					(value: any) => value, 0);
				this.isFalse(testItem.isAssignableFrom(DataForTests.TestClassWithInterface1));
			}

			public predefinedNumber()
			{
				let typeManager = new viewSOC.TypeManager();
				viewSOC.populateWithPrimitiveInfo(typeManager);

				let testItem = typeManager.getPrimitiveInfo(Number);
				this.isNotNull(testItem);

				this.doesNotThrow(()=>testItem.ValidateValueCallback(0));
				this.doesNotThrow(()=>testItem.ValidateValueCallback(-1));
				this.doesNotThrow(()=>testItem.ValidateValueCallback(0.1));
				this.throws(()=>testItem.ValidateValueCallback("0"));
				this.throws(()=>testItem.ValidateValueCallback(true));
				this.throws(()=>testItem.ValidateValueCallback(false));
				this.throws(()=>testItem.ValidateValueCallback(null));
				this.throws(()=>testItem.ValidateValueCallback(undefined));
			}

			public predefinedBoolean()
			{
				let typeManager = new viewSOC.TypeManager();
				viewSOC.populateWithPrimitiveInfo(typeManager);

				let testItem = typeManager.getPrimitiveInfo(Boolean);
				this.isNotNull(testItem);

				this.doesNotThrow(()=>testItem.ValidateValueCallback(true));
				this.doesNotThrow(()=>testItem.ValidateValueCallback(false));
				this.throws(()=>testItem.ValidateValueCallback(0));
				this.throws(()=>testItem.ValidateValueCallback(-1));
				this.throws(()=>testItem.ValidateValueCallback(0.1));
				this.throws(()=>testItem.ValidateValueCallback("0"));
				this.throws(()=>testItem.ValidateValueCallback(null));
				this.throws(()=>testItem.ValidateValueCallback(undefined));
			}

			public predefinedString()
			{
				let typeManager = new viewSOC.TypeManager();
				viewSOC.populateWithPrimitiveInfo(typeManager);

				let testItem = typeManager.getPrimitiveInfo(String);
				this.isNotNull(testItem);

				this.doesNotThrow(()=>testItem.ValidateValueCallback("0"));
				this.doesNotThrow(()=>testItem.ValidateValueCallback(""));
				this.throws(()=>testItem.ValidateValueCallback(true));
				this.throws(()=>testItem.ValidateValueCallback(false));
				this.throws(()=>testItem.ValidateValueCallback(0));
				this.throws(()=>testItem.ValidateValueCallback(-1));
				this.throws(()=>testItem.ValidateValueCallback(0.1));
				this.throws(()=>testItem.ValidateValueCallback(null));
				this.throws(()=>testItem.ValidateValueCallback(undefined));
			}

			public predefinedDate()
			{
				let typeManager = new viewSOC.TypeManager();
				viewSOC.populateWithPrimitiveInfo(typeManager);

				let testItem = typeManager.getPrimitiveInfo(Date);
				this.isNotNull(testItem);

				this.doesNotThrow(()=>testItem.ValidateValueCallback(new Date()));
				this.throws(()=>testItem.ValidateValueCallback(true));
				this.throws(()=>testItem.ValidateValueCallback(false));
				this.throws(()=>testItem.ValidateValueCallback(0));
				this.throws(()=>testItem.ValidateValueCallback(-1));
				this.throws(()=>testItem.ValidateValueCallback(0.1));
				this.throws(()=>testItem.ValidateValueCallback("0"));
				this.throws(()=>testItem.ValidateValueCallback(null));
				this.throws(()=>testItem.ValidateValueCallback(undefined));
			}

		}
	}
}