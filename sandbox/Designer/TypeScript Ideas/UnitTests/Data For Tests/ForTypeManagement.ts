/// <reference path="../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../Scripts/ViewSOC/IIdentity.ts" />



namespace DataForTests
{
//	export const memberName1 = 'MemberName1';
//	export const memberName2 = 'Namespace1.MemberName2';
//	export const memberName3 = 'Namespace1.MemberName3';
//	export const memberName4 = 'Namespace1.MemberName4';

	export const unknownMemberName = 'UNKNOWN';

	export const InterfaceID_TestInterface1 = "TestInterface1";
	export const InterfaceID_TestInterface2 = "TestInterface2";
	export const InterfaceID_TestInterface1Extended = "TestInterface1Extended";
	export const InterfaceID_TestInterface1Companion = "TestInterface1Companion";

	export class ImplementationOfIIdentity extends viewSOC.TypedClass implements viewSOC.IIdentity
	{
		public ID: string;

		public isMatch(criteria: viewSOC.IdentityMatch): boolean
		{
			return criteria.isMatch(this);
		}
	}

	export class TestConstructorWithNoParms extends ImplementationOfIIdentity
	{
		constructor()
		{
			super();
			this.ID = "UNASSIGNED";
		}
	}

	export class TestConstructorWithID extends ImplementationOfIIdentity
	{
		constructor(id:string)
		{
			super();
			this.ID = id;
		}
	}

	export class TestConstructorWithIDCreator extends viewSOC.BaseClassCreator
	{
		public Id: string;

		protected instanceCreator(constructorFunction: Function): viewSOC.IType
		{
			return new (<any>constructorFunction)(this.Id);
		}
	}


	export class TestConstructorWithTwoParameters extends TestConstructorWithID
	{
		constructor(id:string, value: string)
		{
			super(id);
			this.Value = value;
		}

		public Value: string;
	}

	export class TestConstructorWithTwoParametersCreator extends TestConstructorWithIDCreator
	{
		public Value: string;

		protected instanceCreator(constructorFunction: Function): viewSOC.IType
		{
			return new (<any>constructorFunction)(this.Id, this.Value);
		}
	}

	export interface TestInterface1
	{
		Interface1: string;
	}

	export interface TestInterface2
	{
		Interface2: string;
	}

	export interface TestInterface1Companion
	{
		Companion1: number;
	}

	export interface TestInterface1Extended extends TestInterface1, TestInterface1Companion
	{
		ExtendedInterface1: string;
	}

	export class TestClassWithoutExtendsOrInterfaces extends ImplementationOfIIdentity
	{
	}

	export class TestClassWithInterface1 extends ImplementationOfIIdentity implements TestInterface1
	{
		Interface1: string;
	}

	export class TestClassWithInterface2 extends ImplementationOfIIdentity implements TestInterface2
	{
		Interface2: string;
		ExtendedInterface2: string;
	}

	export class TestClassWithTwoInterfaces extends ImplementationOfIIdentity implements TestInterface1, TestInterface2
	{
		Interface1: string;
		Interface2: string;
		ExtendedInterface2: string;
	}

	export class TestClassWithExtendsAndNoInterfaces extends TestClassWithoutExtendsOrInterfaces
	{
	}

	export class TestClassWithExtendsAndTwoInterfaces extends TestClassWithoutExtendsOrInterfaces implements TestInterface1, TestInterface2
	{
		Interface1: string;
		Interface2: string;
		ExtendedInterface2: string;
	}


	export class TestClassWithInterfaceCompanion1 
		extends TestClassWithInterface1 
		implements TestInterface1Extended
	{
		Interface1: string;
		Companion1: number;
		ExtendedInterface1: string;
	}

	export function createFullTypeManagerForIdentities() : viewSOC.TypeManager
	{
		let tm = new viewSOC.TypeManager(viewSOC.MemberResolver.Default);
		new viewSOC.ClassInfo(tm, 'DataForTests', ImplementationOfIIdentity, 
			"viewSOC", 
			[viewSOC.InterfaceID_IIdentity],
			viewSOC.ParameterlessCreator);
		new viewSOC.ClassInfo(tm, 'DataForTests', TestConstructorWithNoParms,
			null,
			null,
			viewSOC.ParameterlessCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestConstructorWithID,
			null, null,
			TestConstructorWithIDCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestConstructorWithTwoParameters,
			null,
			null,
			TestConstructorWithTwoParametersCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestClassWithInterface1,
			null, 
			[DataForTests.InterfaceID_TestInterface1],
			viewSOC.ParameterlessCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestClassWithInterface2,
			null, 
			[DataForTests.InterfaceID_TestInterface2],
			viewSOC.ParameterlessCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestClassWithInterfaceCompanion1,
			null, 
			[DataForTests.InterfaceID_TestInterface1Extended],
			viewSOC.ParameterlessCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestClassWithoutExtendsOrInterfaces,
			null, 
			null,
			viewSOC.ParameterlessCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestClassWithExtendsAndNoInterfaces,
			null, 
			null,
			viewSOC.ParameterlessCreator);

		new viewSOC.ClassInfo(tm, 'DataForTests', TestClassWithExtendsAndTwoInterfaces,
			null, 
			null,
			viewSOC.ParameterlessCreator);

		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestInterface1);
		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestInterface2);
		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestInterface1Companion);
		new viewSOC.InterfaceInfo(tm, DataForTests.InterfaceID_TestInterface1Extended,
			[DataForTests.InterfaceID_TestInterface1, 
				DataForTests.InterfaceID_TestInterface1Companion]);
		return tm;
	}

}
