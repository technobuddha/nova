/// <reference path="../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace ClassInfoTests
	{
		const localNamespace = 'Tests.ClassInfoTests';

		export class TestCases extends tsUnit.TestClassExtended {


			public constructor_nullResolver() 
			{
				class TestClass
				{
				}
				this.isNullOrUndefined(TestClass.prototype[viewSOC.TypeInfoPropertyName]);
				this.isNotNull(viewSOC.MemberResolver.Default);
				let testItem = new viewSOC.ClassInfo(null, localNamespace, TestClass, null);
				this.areIdentical(viewSOC.MemberResolver.Default, testItem.MemberResolver);

				this.areIdentical(testItem, TestClass.prototype[viewSOC.TypeInfoPropertyName]);
				this.areIdentical(testItem.MemberName, localNamespace + '.' + "TestClass");
				this.areIdentical(testItem.MemberType, viewSOC.MemberType.Class);
				this.isNull(testItem.Extends);
				this.isNull(testItem.Interfaces);
				this.isNull(testItem.ClassCreator);
				this.isNotNull(testItem.ValidateValueCallback);
				this.isNotNull(testItem.ValueResolverCallback);
				this.isNotNull(testItem.getProperties());
				this.areIdentical(testItem.getProperties().count(), 0);
			}

			public constructor_WithResolver() 
			{
				class TestClass
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				this.isNullOrUndefined(TestClass.prototype[viewSOC.TypeInfoPropertyName]);
				this.isNotNull(viewSOC.MemberResolver.Default);
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				this.areIdentical(resolver, testItem.MemberResolver);

				this.areIdentical(testItem, TestClass.prototype[viewSOC.TypeInfoPropertyName]);
				this.areIdentical(testItem.MemberName, localNamespace + '.' + "TestClass");
				this.areIdentical(testItem.MemberType, viewSOC.MemberType.Class);
				this.isNull(testItem.Extends);
				this.isNull(testItem.Interfaces);
				this.isNull(testItem.ClassCreator);
				this.isNotNull(testItem.ValidateValueCallback);
				this.isNotNull(testItem.ValueResolverCallback);
				this.isNotNull(testItem.getProperties());
				this.areIdentical(testItem.getProperties().count(), 0);
			}

			public constructor_Extends()
			{
				class TestClass
				{
				}
				class ExtendedTestClass extends TestClass
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, ExtendedTestClass, null);

				this.areIdentical(extendsFromItem.Extends, testItem);
				this.isNull(extendsFromItem.Interfaces);
			}
		
			public constructor_OneInterfaceNoExtends()
			{
				interface TestInterface
				{
				}
				class TestClass implements TestInterface
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null, ["TestInterface"]);
				let interfaceItem1 = new viewSOC.InterfaceInfo(resolver, "TestInterface");

				this.areIdentical(testItem.MemberName, localNamespace + '.' + TestClass.name);
				this.areIdentical(testItem.MemberType, viewSOC.MemberType.Class);
				this.isNull(testItem.Extends);
				this.isNotNull(testItem.Interfaces);
				//this.areIdentical(testItem.Interfaces.length, 1);
				this.isArrayWithLength(testItem.Interfaces, 1);
				this.areIdentical(testItem.Interfaces[0], interfaceItem1);
			}

			public constructor_TwoInterfacesExtends()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}

				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, 
					["TestInterface1", "TestInterface2"]);
				let interfaceItem1 = new viewSOC.InterfaceInfo(resolver, "TestInterface1");
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, "TestInterface2");
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);

				this.areIdentical(testItem.MemberName, localNamespace + '.' + TestClassExtends.name);
				this.areIdentical(testItem.MemberType, viewSOC.MemberType.Class);
				this.areIdentical(testItem.Extends, extendsFromItem);
				this.isNotNull(testItem.Interfaces);
		//		this.areIdentical(testItem.Interfaces.length, 2);
				this.isArrayWithLength(testItem.Interfaces, 2);
				this.areIdentical(testItem.Interfaces[0], interfaceItem1);
				this.areIdentical(testItem.Interfaces[1], interfaceItem2);
			}

			public isAssignableFrom_Itself_Success()
			{
				class TestClass
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				this.isTrue(testItem.isAssignableFrom(TestClass));
			}
			public isAssignableFrom_ItselfAsMemberName_Success()
			{
				class TestClass
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				this.isTrue(testItem.isAssignableFrom(testItem.MemberName));
			}

			public isAssignableFrom_Ancestor_Success()
			{
				class TestClass
				{
				}
				class TestClassExtends extends TestClass
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);

				this.isTrue(testItem.isAssignableFrom(TestClass));
			}

			public isAssignableFrom_AncestorAsMemberName_Success()
			{
				class TestClass
				{
				}
				class TestClassExtends extends TestClass
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);

				this.isTrue(testItem.isAssignableFrom(extendsFromItem.MemberName));
			}

			public isAssignableFrom_UnregisteredClass_Error()
			{
				class TestClass
				{
				}
				class TestClass2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				this.throws(()=> testItem.isAssignableFrom(TestClass2));	// this class was not registered in the resolver
			}

			public isAssignableFrom_UnknownMemberName_Fail()
			{
				class TestClass
				{
				}
				class TestClass2
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				this.isFalse(testItem.isAssignableFrom("UNKNOWN"));
			}

			public isAssignableFrom_Ancestor_Fail()
			{
				interface TestInterface1
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				this.isFalse(testItem.isAssignableFrom(interfaceItem.MemberName));
			}

			public isAssignableFrom_NoAncestor_Fail()
			{
				class TestClass
				{
				}
				class TestClass2
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let testItem2 = new viewSOC.ClassInfo(resolver, localNamespace, TestClass2, null);
				this.isFalse(testItem.isAssignableFrom(TestClass2));
			}

			public isAssignableFrom_Itself_ExtendsAndInterfaces_Success()
			{

				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');

				this.isTrue(testItem.isAssignableFrom(TestClassExtends));
			}

			public isAssignableFrom_Extends_ExtendsAndInterfaces_Success()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');

				this.isTrue(testItem.isAssignableFrom(TestClass));
			}

			public isAssignableFrom_Interface1_ExtendsAndInterfaces_Success()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');


				this.isTrue(testItem.isAssignableFrom(interfaceItem.MemberName));

			}

			public isAssignableFrom_Interface2_ExtendsAndInterfaces_Success()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');

				this.isTrue(testItem.isAssignableFrom(interfaceItem2.MemberName));
			}

			public isAssignableFrom_ExtendsAndInterfaces_Fail()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}

				class TestClass2
				{
				}

				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');
				let classItem2 = new viewSOC.ClassInfo(resolver, localNamespace, TestClass2, null, null);


				this.isFalse(testItem.isAssignableFrom(TestClass2));
			}

			public isAssignableFrom_ExtendsAndInterfacesAsMemberName_Fail()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}
				class TestClass2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');
				let classItem2 = new viewSOC.ClassInfo(resolver, localNamespace, TestClass2, null, null);


				this.isFalse(testItem.isAssignableFrom(classItem2.MemberName));
			}

			public instanceOf_Itself_ExtendsAndInterfaces_Success()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');


				this.isTrue(testItem.instanceOf(TestClassExtends));
			}

			public instanceOf_ItselfAsMemberName_ExtendsAndInterfaces_Success()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');


				this.isTrue(testItem.instanceOf(testItem.MemberName));
			}

			public instanceOf_Extends_ExtendsAndInterfaces_Success()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');

				this.isTrue(testItem.instanceOf(TestClass));
			}

			public instanceOf_Interface_ExtendsAndInterfaces_Fail()
			{
				interface TestInterface1
				{
				}
				interface TestInterface2
				{
				}
				class TestClass
				{
				}
				class TestClassExtends extends TestClass implements TestInterface1, TestInterface2
				{
				}


				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClassExtends, null, ["TestInterface1", "TestInterface2"]);
				let extendsFromItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null);
				let interfaceItem = new viewSOC.InterfaceInfo(resolver, 'TestInterface1');
				let interfaceItem2 = new viewSOC.InterfaceInfo(resolver, 'TestInterface2');

				this.isFalse(testItem.instanceOf(interfaceItem.MemberName));
			}

			public creatorClass()
			{
				class TestClass extends viewSOC.TypedClass
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass,
					null, null, viewSOC.ParameterlessCreator);

				this.isTrue(typeof(testItem.ClassCreator) === 'function');

			}

			public makeClassCreatorInstance_NotSetup_Fail()
			{
				class TestClass extends viewSOC.TypedClass
				{
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass,
					null, null,
					null);

				this.throws(()=> { testItem.makeClassCreatorInstance(); });
			}


			public makeClassCreatorInstance_Success()
			{
				class TestClass extends viewSOC.TypedClass
				{
					constructor()
					{
						super();
						this.ID = "UNASSIGNED";
					}
					public ID: String;
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null, null, viewSOC.ParameterlessCreator);

				let classCreator = testItem.makeClassCreatorInstance();
				this.isNotNull(classCreator);
				this.isTrue(classCreator instanceof viewSOC.ParameterlessCreator);

				let createdInstance = classCreator.create();
				this.areIdentical(createdInstance.getTypeInfo(), testItem);
				this.areIdentical((<viewSOC.IIdentity>createdInstance).ID, "UNASSIGNED");

			}

			public create_TwoParameters_Success()
			{
				class TestClass extends viewSOC.Identity
				{
					constructor(id: string, name: String)
					{
						super(id);
						this.Name = name;
					}
					public Name: String;
				}

				class TestClassCreator extends viewSOC.IdentityCreator
				{
					public Name: string;

					protected instanceCreator(constructorFunction: Function): viewSOC.IType
					{
						return new (<any>constructorFunction)(this.Id, this.Name);
					}
				}
				let resolver = new Mocks.MockMemberResolver();
				let testItem = new viewSOC.ClassInfo(resolver, localNamespace, TestClass, null, null, TestClassCreator);

				let classCreator = <TestClassCreator>testItem.makeClassCreatorInstance();
				classCreator.Id = "test";
				classCreator.Name = "x";
				let createdInstance = classCreator.create();
				this.areIdentical(createdInstance.getTypeInfo(), testItem);
				this.areIdentical((<TestClass>createdInstance).ID, "test");
				this.areIdentical((<TestClass>createdInstance).Name, "x");

			}

		}
	}
}