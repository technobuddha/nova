/// <reference path="../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace TypeManagerTests
	{
		const initialLengthOfTypeManager = 7;

		export class TestCases extends tsUnit.TestClassExtended 
		{

			public constructor_NullParameter()
			{
				let testItem = new viewSOC.TypeManager();
				this.areIdentical(initialLengthOfTypeManager, testItem.length);	// constructor defines several types
			}

			public constructor_ExistingTypeManagerParameter()
			{
				function Primitive(initialValue)
				{
					this._initialValue = initialValue;
				}
				let source = new viewSOC.TypeManager();
				new viewSOC.PrimitiveInfo(source, Primitive, (value)=> true, (value)=> value, true);
				this.areIdentical(initialLengthOfTypeManager + 1, source.length);
				let testItem = new viewSOC.TypeManager(source);
				this.areIdentical(0, testItem.length);
				new viewSOC.PrimitiveInfo(source, Number, (value)=> true, (value)=> value, 0);
				this.areIdentical(initialLengthOfTypeManager + 2, source.length);
				this.areIdentical(0, testItem.length);
				new viewSOC.PrimitiveInfo(testItem, Boolean, (value)=> true, (value)=> value, 0);
				this.areIdentical(1, testItem.length);
			}

			public defaultStatic_Populated()
			{
				let testItem = <viewSOC.TypeManager>viewSOC.MemberResolver.Default;
				this.isNotNull(testItem);
				this.isTrue(testItem.isRegistered(Number));
				this.isTrue(testItem.isRegistered(String));
				this.isTrue(testItem.isRegistered(Boolean));
				this.isTrue(testItem.isRegistered(Date));
			}

			public getTypeInfoStatic_Function()
			{
				function Primitive(initialValue)
				{
					this._initialValue = initialValue;
				}
				let testItem = new viewSOC.TypeManager();
				new viewSOC.PrimitiveInfo(testItem, Primitive, (value)=> true, (value)=> value, true);
				this.isTrue(testItem.isRegistered(Primitive));
				let info = viewSOC.TypeInfo.retrieveTypeInfo(Primitive);
				this.isNotNull(info);
				this.areIdentical(viewSOC.PrimitiveInfoNamespace + "." + Primitive.name, info.MemberName);
			}

			public getTypeInfoStatic_Instance()
			{
				function Primitive(initialValue)
				{
					this._initialValue = initialValue;
				}
				let testItem = new viewSOC.TypeManager();
				new viewSOC.PrimitiveInfo(testItem, Primitive, (value)=> true, (value)=> value, true);
				let obj = new Primitive(true);
				let info = viewSOC.TypeInfo.retrieveTypeInfo(obj);
				this.isNotNull(info);
				this.areIdentical(viewSOC.PrimitiveInfoNamespace + "." + Primitive.name, info.MemberName);
			}

			public getTypeInfoStatic_NotFound_ReturnNull()
			{
				function Primitive(initialValue)
				{
					this._initialValue = initialValue;
				}
				function Primitive2(initialValue)
				{
					this._initialValue = initialValue;
				}
				let testItem = new viewSOC.TypeManager();
				new viewSOC.PrimitiveInfo(testItem, Primitive, (value)=> true, (value)=> value, true);
				let info = viewSOC.TypeInfo.retrieveTypeInfo(Primitive2);
				this.isNull(info);
			}

			public getTypeInfoStatic_NotFound_Error()
			{
				function Primitive(initialValue)
				{
					this._initialValue = initialValue;
				}
				function Primitive2(initialValue)
				{
					this._initialValue = initialValue;
				}
				let testItem = new viewSOC.TypeManager();
				new viewSOC.PrimitiveInfo(testItem, Primitive, (value)=> true, (value)=> value, true);
				this.throws(()=> viewSOC.TypeInfo.retrieveTypeInfo(Primitive2, true));
			}

			public typeIdentifierToMemberNameStatic_AsString()
			{
				const identifier = "Identifier";
				this.areIdentical(identifier, viewSOC.TypeInfo.typeIdentifierToMemberName(identifier));
			}

			public typeIdentifierToMemberNameStatic_AsFunction()
			{
				function Primitive(initialValue)
				{
					this._initialValue = initialValue;
				}
				let testItem = new viewSOC.TypeManager();
				new viewSOC.PrimitiveInfo(testItem, Primitive, (value)=> true, (value)=> value, true);

				this.areIdentical(viewSOC.PrimitiveInfoNamespace + "." + Primitive.name, viewSOC.TypeInfo.typeIdentifierToMemberName(Primitive));
			}

			public registerTypeInfo_Class() 
			{
				interface TestInterface1
				{
				}
				class TestClass extends viewSOC.Identity implements TestInterface1
				{
				}
				let testItem = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
			
				new viewSOC.ClassInfo(testItem, "Tests", TestClass, 
					"viewSOC", 
					["TestInterface1"],
					viewSOC.ParameterlessCreator);
				new viewSOC.InterfaceInfo(testItem, "TestInterface1");
				this.isTrue(testItem.isRegistered(TestClass));
				let info = testItem.getMemberInfo("Tests." + TestClass.name);
				this.isNotNull(info, null);
				let infoForClass = testItem.getClassInfo(TestClass);
				this.isNotNull(infoForClass);
				this.areIdentical(info, infoForClass);
				this.areIdentical("Tests." + TestClass.name, info.MemberName);
				this.areIdentical(viewSOC.MemberType.Class, info.MemberType);
				let classInfo = <viewSOC.ClassInfo>info;
				this.isArrayWithLength(classInfo.Interfaces, 1);
				this.areIdentical(classInfo.Interfaces[0].MemberName, "TestInterface1");
			}

			public registerInterface() 
			{
				interface TestInterface
				{
				}
				interface TestInterfaceExtends extends TestInterface
				{
				}
				let testItem = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.InterfaceInfo(testItem, "TestInterfaceExtends", 
					["TestInterface"]);
				new viewSOC.InterfaceInfo(testItem, "TestInterface");
				this.isTrue(testItem.isRegistered("TestInterfaceExtends"));
				let info = testItem.getMemberInfo("TestInterfaceExtends");
				this.isNotNull(info);
				let infoForInterface = testItem.getInterfaceInfo("TestInterfaceExtends");
				this.isNotNull(infoForInterface);
				this.areIdentical(info, infoForInterface);
				this.areIdentical("TestInterfaceExtends", info.MemberName);
				this.areIdentical(viewSOC.MemberType.Interface, info.MemberType);
				let interfaceInfo = <viewSOC.InterfaceInfo>info;
				this.isArrayWithLength(interfaceInfo.Extends, 1);
				this.areIdentical(interfaceInfo.Extends[0].MemberName, "TestInterface");
			}

			public registerPrimitive() 
			{
				function Primitive(initialValue)
				{
					this._initialValue = initialValue;
				}

				let testItem = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.PrimitiveInfo(testItem, Primitive, 
					(value: any) => {},
					(value: any) => value, 0);
				this.isTrue(testItem.isRegistered(Primitive));
				let info = testItem.getMemberInfo(viewSOC.PrimitiveInfoNamespace + "." + Primitive.name);
				this.isNotNull(info);
				let infoForPrimitive = testItem.getPrimitiveInfo(Primitive);
				this.isNotNull(infoForPrimitive);
				this.areIdentical(info, infoForPrimitive);
				this.areIdentical(viewSOC.PrimitiveInfoNamespace + "." + Primitive.name, info.MemberName);
				this.areIdentical(viewSOC.MemberType.Primitive, info.MemberType);
				let typedInfo = <viewSOC.PrimitiveInfo>info;
				this.isNotNull(typedInfo.ValidateValueCallback);
				this.isNotNull(typedInfo.ValueResolverCallback);
			}

			public getMemberInfo_Interface() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				let info = testItem.getMemberInfo(DataForTests.InterfaceID_TestInterface1);
				this.isNotNull(info);
				this.areIdentical(info.MemberName, DataForTests.InterfaceID_TestInterface1);
				this.areIdentical(info.MemberType, viewSOC.MemberType.Interface);
			}

			public getMemberInfo_Class() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				let info = testItem.getMemberInfo("DataForTests.TestClassWithInterface2");
				this.isNotNull(info);
				this.areIdentical(info.MemberName, "DataForTests.TestClassWithInterface2");
				this.areIdentical(info.MemberType, viewSOC.MemberType.Class);
			}

			public getMemberInfo_Fail() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				let info = testItem.getMemberInfo(DataForTests.unknownMemberName);
				this.isNull(info);
			}

			public getInterfaceInfo() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				let info = testItem.getInterfaceInfo(DataForTests.InterfaceID_TestInterface1);
				this.isNotNull(info);
				this.areIdentical(info.MemberName, DataForTests.InterfaceID_TestInterface1);
				this.areIdentical(info.MemberType, viewSOC.MemberType.Interface);
			}

			public getInterfaceInfo_NotAnInterface_Fail() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.throws(()=>testItem.getInterfaceInfo("DataForTests.TestClassWithExtendsAndNoInterfaces"));
			}

			public getClassInfo() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				let info = testItem.getClassInfo(DataForTests.TestClassWithExtendsAndNoInterfaces);
				this.isNotNull(info);
				this.areIdentical(info.MemberName, "DataForTests.TestClassWithExtendsAndNoInterfaces");
				this.areIdentical(info.MemberType, viewSOC.MemberType.Class);
			}

			public getClassInfo_AsMemberName() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				let info = testItem.getClassInfo("DataForTests.TestClassWithExtendsAndNoInterfaces");
				this.isNotNull(info);
				this.areIdentical(info.MemberName, "DataForTests.TestClassWithExtendsAndNoInterfaces");
				this.areIdentical(info.MemberType, viewSOC.MemberType.Class);
			}

			public getClassInfo_NotAClass_Fail() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.throws(()=>testItem.getClassInfo(Boolean));
			}

			public instanceOf_Full_Parent() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.instanceOf(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.TestClassWithInterface1));
			}

			public instanceOf_Full_Parent_AsMemberName() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.instanceOf("DataForTests.TestClassWithInterfaceCompanion1",
					"DataForTests.TestClassWithInterface1"));
			}

			public instanceOf_Full_GrandParent() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.instanceOf(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.ImplementationOfIIdentity));
			}
			public instanceOf_Full_Same() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.instanceOf(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.TestClassWithInterfaceCompanion1));
			}
			public instanceOf_Full_Fail() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isFalse(testItem.instanceOf(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.TestClassWithInterface2));
			}

			public isAssignableFrom_Full_Parent() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.TestClassWithInterface1));
			}
			public isAssignableFrom_Full_GrandParent() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.ImplementationOfIIdentity));
			}
			public isAssignableFrom_Full_Same() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.TestClassWithInterfaceCompanion1));
			}
			public isAssignableFrom_Full_Fail() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isFalse(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.TestClassWithInterface2));
			}
			public isAssignableFrom_Full_InterfaceOnSelf() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.InterfaceID_TestInterface1Extended));
			}
			public isAssignableFrom_Full_InterfaceOnParent() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.InterfaceID_TestInterface1));
			}
			public isAssignableFrom_Full_InterfaceOnInterface() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					DataForTests.InterfaceID_TestInterface1Companion));
			}
			public isAssignableFrom_Full_InterfaceOnGrandParent() 
			{
				let testItem = DataForTests.createFullTypeManagerForIdentities();
				this.isTrue(testItem.isAssignableFrom(DataForTests.TestClassWithInterfaceCompanion1,
					viewSOC.InterfaceID_IIdentity));
			}

			public makeClassCreatorInstance()
			{
				let typeManager = DataForTests.createFullTypeManagerForIdentities();
				let testItem = typeManager.makeClassCreatorInstance(DataForTests.TestConstructorWithNoParms);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof viewSOC.ParameterlessCreator);
			}

		}
	}
}