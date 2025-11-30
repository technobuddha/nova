/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../Mocks/MockMemberResolver.ts" />

namespace Tests
{
	export namespace InterfaceInfoTests
	{
		const memberName1 = 'MemberName1';
		const memberName2 = 'Namespace1.MemberName2';
		const unknownMemberName = 'UNKNOWN';

		export class TestCases extends tsUnit.TestClassExtended {

			public constructor_nullResolver() 
			{
				this.isNotNull(viewSOC.MemberResolver.Default);
				let testItem = new viewSOC.InterfaceInfo(null, memberName1);
				this.areIdentical(viewSOC.MemberResolver.Default, testItem.MemberResolver);
				this.areIdentical(testItem.MemberName, memberName1);
				this.areIdentical(testItem.MemberType, viewSOC.MemberType.Interface);
				this.isNull(testItem.Extends);
			
			}

			public constructor_Resolver_NoExtensions()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.InterfaceInfo(resolver, memberName1);
				this.areIdentical(testItem.MemberName, memberName1);
				this.areIdentical(testItem.MemberType, viewSOC.MemberType.Interface);
				this.isNull(testItem.Extends);
			}

			public constructor_OneExtension()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.InterfaceInfo(resolver, memberName1, [memberName2]);
				let extendsFromItem = new viewSOC.InterfaceInfo(resolver, memberName2);

				this.isNotNull(testItem.Extends);
				this.isArrayWithLength(testItem.Extends, 1);
				this.areIdentical(testItem.Extends[0], extendsFromItem);
			}

			public isAssignableFrom_Itself_Success()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.InterfaceInfo(resolver, memberName1);
				this.isTrue(testItem.isAssignableFrom(memberName1));
			}
			public isAssignableFrom_Ancestor_Success()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.InterfaceInfo(resolver, memberName1, [memberName2]);
				let extendsFromItem = new viewSOC.InterfaceInfo(resolver, memberName2);

				this.isTrue(testItem.isAssignableFrom(memberName2));
			}

			public isAssignableFrom_Itself_Fail()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.InterfaceInfo(resolver, memberName1);
				this.isFalse(testItem.isAssignableFrom(unknownMemberName));
			}
			public isAssignableFrom_Ancestor_Fail()
			{
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.InterfaceInfo(resolver, memberName1, [memberName2]);
				let extendsFromItem = new viewSOC.InterfaceInfo(resolver, memberName2);
				this.isFalse(testItem.isAssignableFrom(unknownMemberName));
			}
		}
	}
}