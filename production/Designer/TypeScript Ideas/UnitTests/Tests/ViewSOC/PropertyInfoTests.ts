/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../Mocks/MockMemberResolver.ts" />

namespace Tests
{
	export namespace PropertyInfoTests
	{
		export class TestCases extends tsUnit.TestClassExtended {


			public constructor_valid() 
			{
				class TestPropertyType extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestClass extends viewSOC.TypedClass
				{
					public Property1: TestPropertyType;
				}

				let resolver = new Mocks.MockMemberResolver();
				let entityInfo = new viewSOC.ClassInfo(resolver, "Tests", TestClass, "viewSOC", null, viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType, "viewSOC", null, 
					viewSOC.ParameterlessCreator);

				let testItem = new viewSOC.PropertyInfo(TestClass, "Property1", TestPropertyType);

				this.areIdentical("Property1", testItem.MemberName);
				this.areIdentical(viewSOC.MemberType.Property, testItem.MemberType);
				let typedInfo = <viewSOC.PropertyInfo>testItem;
				this.isNotNull(testItem.PropertyTypeInfo);
				this.areIdentical(TestPropertyType, testItem.PropertyTypeInfo.ConstructorFunction);

				this.isNotNull(entityInfo.getProperties());
				this.areIdentical(entityInfo.getProperties().count(), 1);
				let propertyInfoResult = entityInfo.getProperty("Property1");
				this.isNotNull(propertyInfoResult);
				this.areIdentical(propertyInfoResult, testItem);
			}

			public constructor_NullTestClassParameter_Error() 
			{
				class TestPropertyType extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestClass extends viewSOC.TypedClass
				{
					public Property1: TestPropertyType;
				}

				let resolver = new Mocks.MockMemberResolver();
				let entityInfo = new viewSOC.ClassInfo(resolver, "Tests", TestClass, "viewSOC", null, viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType, "viewSOC", null, 
					viewSOC.ParameterlessCreator);

				this.throws(()=> new viewSOC.PropertyInfo(null, "Property1", TestPropertyType));
			}

			public constructor_NullPropertyNameParameter_Error() 
			{
				class TestPropertyType extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestClass extends viewSOC.TypedClass
				{
					public Property1: TestPropertyType;
				}

				let resolver = new Mocks.MockMemberResolver();
				let entityInfo = new viewSOC.ClassInfo(resolver, "Tests", TestClass, "viewSOC", null, viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType, "viewSOC", null, 
					viewSOC.ParameterlessCreator);

				this.throws(()=> new viewSOC.PropertyInfo(TestClass, null, TestPropertyType));
			}

			public constructor_NullPropertyTypeParameter_Error() 
			{
				class TestPropertyType extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestClass extends viewSOC.TypedClass
				{
					public Property1: TestPropertyType;
				}

				let resolver = new Mocks.MockMemberResolver();
				let entityInfo = new viewSOC.ClassInfo(resolver, "Tests", TestClass, "viewSOC", null, viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType, "viewSOC", null, 
					viewSOC.ParameterlessCreator);

				this.throws(()=> new viewSOC.PropertyInfo(TestClass, "Property1", null));
			}


			public attachToClassInfo_NotFound()
			{
				class TestPropertyType extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestClass extends viewSOC.TypedClass
				{
					public Property1: TestPropertyType;
				}

				let resolver = new Mocks.MockMemberResolver();
				let entityInfo = new viewSOC.ClassInfo(resolver, "Tests", TestClass, "viewSOC", null,viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType, "viewSOC", null, viewSOC.ParameterlessCreator);

				let testItem = new viewSOC.PropertyInfo(TestClass, "Property1", TestPropertyType);
				let propertyInfoResult = entityInfo.getProperty("UNKNOWN");
				this.isNull(propertyInfoResult);
			}

			public attachToClassInfo_NotFound_Error()
			{
				class TestPropertyType extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestClass extends viewSOC.TypedClass
				{
					public Property1: TestPropertyType;
				}

				let resolver = new Mocks.MockMemberResolver();
				let entityInfo = new viewSOC.ClassInfo(resolver, "Tests", TestClass, "viewSOC", null, viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType, "viewSOC", null, viewSOC.ParameterlessCreator);

				let testItem = new viewSOC.PropertyInfo(TestClass, "Property1", TestPropertyType);
				this.throws(()=> entityInfo.getProperty("UNKNOWN", true));
			}


			public attachToClassInfo_Multiple()
			{
				class TestPropertyType extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestPropertyType2 extends viewSOC.TypedClass
				{
					public Value: string;
				}

				class TestClass extends viewSOC.TypedClass
				{
					public Property1: TestPropertyType;
					public Property2: TestPropertyType2;
					public Property3: TestPropertyType;
				}

				let resolver = new Mocks.MockMemberResolver();
				let entityInfo = new viewSOC.ClassInfo(resolver, "Tests", TestClass, "viewSOC", null, viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType, "viewSOC", null, 
					viewSOC.ParameterlessCreator);
				new viewSOC.ClassInfo(resolver, "Tests", TestPropertyType2, "viewSOC", null, 
					viewSOC.ParameterlessCreator);

				let testItem1 = new viewSOC.PropertyInfo(TestClass, "Property1", TestPropertyType);
				let testItem2 = new viewSOC.PropertyInfo(TestClass, "Property2", TestPropertyType2);
				let testItem3 = new viewSOC.PropertyInfo(TestClass, "Property3", TestPropertyType);
				this.areIdentical(entityInfo.getProperties().count(), 3);
				let propertyInfoResult = entityInfo.getProperty("Property1");
				this.areIdentical(propertyInfoResult, testItem1);
				let propertyInfoResult2 = entityInfo.getProperty("Property2");
				this.areIdentical(propertyInfoResult2, testItem2);
				let propertyInfoResult3 = entityInfo.getProperty("Property3");
				this.areIdentical(propertyInfoResult3, testItem3);
			}


			// getProperties vs getLocalProperties
			public getProperties_ExtendedClass()
			{
				class TestClass extends viewSOC.TypedClass
				{
					constructor()
					{
						super();
						this.Property1 = "ORIGINAL";
						this.Property2 = 0;
					}
					public Property1: String;
					public Property2: Number;
				}

				class TestClassExtended extends TestClass
				{
					constructor()
					{
						super();
						this.Property3 = false;
					}
					public Property3: Boolean;
				}

				let typeManager = new viewSOC.TypeManager(viewSOC.MemberResolver.Default);
				new viewSOC.ClassInfo(typeManager, "Tests", TestClass, "viewSOC", null, 
					viewSOC.ParameterlessCreator);
				let propertyInfo1 = viewSOC.PropertyInfo.define(TestClass, "Property1", String);
				let propertyInfo2 = viewSOC.PropertyInfo.define(TestClass, "Property2", Number);
				let entityExtendedInfo = new viewSOC.ClassInfo(typeManager, "Tests", TestClassExtended, null, null, 
					viewSOC.ParameterlessCreator);
				let propertyInfo3 = viewSOC.PropertyInfo.define(TestClassExtended, "Property3", Boolean);

				let allProperties = entityExtendedInfo.getProperties();
				this.areIdentical(3, allProperties.count());
				this.isNotNull(allProperties.first(item => item.MemberName === "Property1"));
				this.isNotNull(allProperties.first(item => item.MemberName === "Property2"));
				this.isNotNull(allProperties.first(item => item.MemberName === "Property3"));

				this.areIdentical(propertyInfo1, entityExtendedInfo.getProperty("Property1"));
				this.areIdentical(propertyInfo2, entityExtendedInfo.getProperty("Property2"));
				this.areIdentical(propertyInfo3, entityExtendedInfo.getProperty("Property3"));

			}
		}
	}
}