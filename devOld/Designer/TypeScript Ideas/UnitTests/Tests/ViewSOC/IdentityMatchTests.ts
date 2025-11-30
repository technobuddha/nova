/// <reference path="../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace IdentityMatchTests
	{
		const localNamespace = 'Tests.IdentityMatchTests';

		export class TestCases extends tsUnit.TestClassExtended {

			public constructor_noParameters()
			{
				let testItem = new viewSOC.IdentityMatch();
				this.isNull(testItem.ResultTypeInfo);
				this.isNull(testItem.PropertyMatcher);
				this.isNull(testItem.Or);
			}

			public constructor_allParameters()
			{
				let orItemVal = new viewSOC.IdentityMatch();
				let matcher = new viewSOC.IDMatcher("ID");

				let testItem = new viewSOC.IdentityMatch(viewSOC.Identity, matcher, orItemVal);

				this.areIdentical(testItem.ResultTypeInfo, viewSOC.TypeInfo.retrieveTypeInfo(viewSOC.Identity));
				this.areIdentical(matcher, testItem.PropertyMatcher);
				this.areIdentical(testItem.Or, orItemVal);
			}

			public callbackMatcher_isMatch()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: boolean;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

				let testItem = new viewSOC.CallbackMatcher((checkThis: TestIdentity)=> checkThis.value === true);
				this.isNotNull(testItem.IsMatchHandler);
				this.isTrue(testItem.identitySupported(identityTypeInfo));
				let checkThis = new TestIdentity();
				checkThis.value = true;
				this.isTrue(testItem.isMatch(checkThis, identityTypeInfo));
				checkThis.value = false;
				this.isFalse(testItem.isMatch(checkThis, identityTypeInfo));
			}

			public isMatch_UsingPropertyMatcher()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: boolean;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

				let matcher = new viewSOC.CallbackMatcher((checkThis: TestIdentity)=> checkThis.value === true);
				let testItem = new viewSOC.IdentityMatch(null, matcher);

				let checkThis = new TestIdentity();
				checkThis.value = true;
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = false;
				this.isFalse(testItem.isMatch(checkThis));
			}

			public isMatch_UsingResultType_Success()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: boolean;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

				let testItem = new viewSOC.IdentityMatch(TestIdentity);

				let checkThis = new TestIdentity();
				this.isTrue(testItem.isMatch(checkThis));
			}

			public isMatch_UsingResultType_Fail()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: boolean;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

				let testItem = new viewSOC.IdentityMatch(viewSOC.Rule);	// will not match

				let checkThis = new TestIdentity();
				this.isFalse(testItem.isMatch(checkThis));
			}

			public isMatch_UsingMatchingResultTypeAndPropertyMatcher()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: boolean;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

				let matcher = new viewSOC.CallbackMatcher((checkThis: TestIdentity)=> checkThis.value === true);
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				checkThis.value = true;
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = false;
				this.isFalse(testItem.isMatch(checkThis));
			}

			public isMatch_UsingNonMatchingResultTypeAndPropertyMatcher_PropertyMatcherShouldBeIgnored()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: boolean;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

				let matcher = new viewSOC.CallbackMatcher((checkThis: TestIdentity)=> checkThis.value === true);
				let testItem = new viewSOC.IdentityMatch(viewSOC.Rule, matcher);	// resultType mismatch

				let checkThis = new TestIdentity();
				checkThis.value = true;
				this.isFalse(testItem.isMatch(checkThis));
				checkThis.value = false;
				this.isFalse(testItem.isMatch(checkThis));
			}

			public isMatch_UsingOrToMatch()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: boolean;
					public value2: boolean;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

				let orItem = new viewSOC.IdentityMatch(TestIdentity, new viewSOC.CallbackMatcher((checkThis:TestIdentity)=> checkThis.value2 == true));

				let matcher = new viewSOC.CallbackMatcher((checkThis: TestIdentity)=> checkThis.value === true);
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher, orItem);

				let checkThis = new TestIdentity();
				checkThis.value = false;	// will not match
				checkThis.value2 = true;	// matches to Or
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = false;
				checkThis.value2 = false;	// no match
				this.isFalse(testItem.isMatch(checkThis));
			}

			public TypeIdentifierPropertyMatcher_Match()
			{
				class TestIdentity extends viewSOC.Identity
				{
					constructor(id?:string)
					{
						super(id);
						this.ruleTypeInfo = viewSOC.TypeInfo.retrieveTypeInfo(viewSOC.PresentationRule);
					}
					public ruleTypeInfo: viewSOC.TypeInfo;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher = new viewSOC.TypeIdentifierPropertyMatcher(TestIdentity, 'ruleTypeInfo', 
					typeManager.getInterfaceInfo(viewSOC.InterfaceID_IRule));	// interface of Rule
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				this.isTrue(testItem.isMatch(checkThis));
			}

			public TypeIdentifierPropertyMatcher_Mismatch()
			{
				class TestIdentity extends viewSOC.Identity
				{
					constructor(id?:string)
					{
						super(id);
						this.ruleTypeInfo = viewSOC.TypeInfo.retrieveTypeInfo(viewSOC.PresentationRule);
					}
					public ruleTypeInfo: viewSOC.TypeInfo;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher = new viewSOC.TypeIdentifierPropertyMatcher(TestIdentity, 'ruleTypeInfo', 
					typeManager.getInterfaceInfo(viewSOC.InterfaceID_IView));	// view is a mismatch
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				this.isFalse(testItem.isMatch(checkThis));
			}

			public StringPropertyMatcher_ExactMatch_Success()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: string;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher = new viewSOC.StringPropertyMatcher(TestIdentity, 'value', "TEST");	
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				checkThis.value = "TEST";
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = "MISMATCH";
				this.isFalse(testItem.isMatch(checkThis));
				checkThis.value = "test";
				this.isFalse(testItem.isMatch(checkThis));
			}

			public StringPropertyMatcher_RegexMatch_Success()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: string;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher = new viewSOC.StringPropertyMatcher(TestIdentity, 'value', "~\\d");		// regex to ensure a digit exists
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				checkThis.value = "TEST1";
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = "TEST";
				this.isFalse(testItem.isMatch(checkThis));
			}

			public ArrayOfStringsPropertyMatcher_Success()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: Array<string>;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher = new viewSOC.ArrayOfStringsPropertyMatcher(TestIdentity, 'value', "2");	
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				checkThis.value = ["1", "2", "3"];
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = ["1", "3"];
				this.isFalse(testItem.isMatch(checkThis));
			}

			public IntegerPropertyMatcher_Success()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: number;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher = new viewSOC.IntegerPropertyMatcher(TestIdentity, 'value', 100);	
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				checkThis.value = 100;
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = 101;
				this.isFalse(testItem.isMatch(checkThis));
			}

			public EnumPropertyMatcher_Success()
			{
				enum TestEnum
				{
					Uno,
					Dos,
					Tres
				}
				class TestIdentity extends viewSOC.Identity
				{
					public value: TestEnum;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher = new viewSOC.IntegerPropertyMatcher(TestIdentity, 'value', TestEnum.Dos);	
				let testItem = new viewSOC.IdentityMatch(TestIdentity, matcher);

				let checkThis = new TestIdentity();
				checkThis.value = TestEnum.Dos;
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = TestEnum.Tres;
				this.isFalse(testItem.isMatch(checkThis));
			}

			public AnyMatcher_Success()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: string;
					public value2: string;
					public value3: string;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher1 = new viewSOC.StringPropertyMatcher(TestIdentity, 'value', "1");	
				let matcher2 = new viewSOC.StringPropertyMatcher(TestIdentity, 'value2', "2");	
				let matcher3 = new viewSOC.StringPropertyMatcher(TestIdentity, 'value3', "3");	
				let anyMatcher = new viewSOC.AnyMatcher([matcher1, matcher2, matcher3]);
				let testItem = new viewSOC.IdentityMatch(TestIdentity, anyMatcher);

				let checkThis = new TestIdentity();
				checkThis.value = "1";
				checkThis.value2 = "2";
				checkThis.value3 = "3";
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = "1";
				checkThis.value2 = "200";
				checkThis.value3 = "300";
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = "100";
				checkThis.value2 = "2";
				checkThis.value3 = "300";
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = "100";
				checkThis.value2 = "200";
				checkThis.value3 = "3";
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = "100";
				checkThis.value2 = "200";
				checkThis.value3 = "300";
				this.isFalse(testItem.isMatch(checkThis));
			}

			public AllMatcher_Success()
			{
				class TestIdentity extends viewSOC.Identity
				{
					public value: string;
					public value2: string;
					public value3: string;
				}
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				let identityTypeInfo = new viewSOC.ClassInfo(typeManager, localNamespace, TestIdentity, 'viewSOC', null, viewSOC.IdentityCreator);

		
				let matcher1 = new viewSOC.StringPropertyMatcher(TestIdentity, 'value', "1");	
				let matcher2 = new viewSOC.StringPropertyMatcher(TestIdentity, 'value2', "2");	
				let matcher3 = new viewSOC.StringPropertyMatcher(TestIdentity, 'value3', "3");	
				let anyMatcher = new viewSOC.AllMatcher([matcher1, matcher2, matcher3]);
				let testItem = new viewSOC.IdentityMatch(TestIdentity, anyMatcher);

				let checkThis = new TestIdentity();
				checkThis.value = "1";
				checkThis.value2 = "2";
				checkThis.value3 = "3";
				this.isTrue(testItem.isMatch(checkThis));
				checkThis.value = "1";
				checkThis.value2 = "200";
				checkThis.value3 = "300";
				this.isFalse(testItem.isMatch(checkThis));
				checkThis.value = "100";
				checkThis.value2 = "2";
				checkThis.value3 = "300";
				this.isFalse(testItem.isMatch(checkThis));
				checkThis.value = "100";
				checkThis.value2 = "200";
				checkThis.value3 = "3";
				this.isFalse(testItem.isMatch(checkThis));
				checkThis.value = "100";
				checkThis.value2 = "200";
				checkThis.value3 = "300";
				this.isFalse(testItem.isMatch(checkThis));
			}

			//public isMatch_ID_Identical_AllMustMatchFalse()
			//{
			//	const idval = 'ID';

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval);
			//	testItem.AllMustMatch = false;
			//	this.isTrue(testItem.isMatch(identityItem));

			//}

			//public isMatch_ID_Identical_AllMustMatchTrue()
			//{
			//	const idval = 'ID';

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval);
			//	testItem.AllMustMatch = true;
			//	this.isTrue(testItem.isMatch(identityItem));

			//}

			//public isMatch_ID_Different_AllMustMatchFalse()
			//{
			//	const idval = 'ID';

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval + "DIFFERENT");
			//	testItem.AllMustMatch = false;
			//	this.isFalse(testItem.isMatch(identityItem));

			//}

			//public isMatch_ID_Different_AllMustMatchTrue()
			//{
			//	const idval = 'ID';

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval + "DIFFERENT");
			//	testItem.AllMustMatch = true;
			//	this.isFalse(testItem.isMatch(identityItem));

			//}

			//public isMatch_ID_RegExp_Match()
			//{
			//	const idval = 'ID';
			//	const regexp = 'D';	// must contain 'D'

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch('~' + regexp);
			//	this.isTrue(testItem.isMatch(identityItem));

			//}

			//public isMatch_ID_RegExp_NoMatch()
			//{
			//	const idval = 'ID';
			//	const regexp = '\d';	// must contain a digit

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch('~' + regexp);
			//	this.isFalse(testItem.isMatch(identityItem));

			//}



			//public isMatch_ResultType_Interface_Match_AllMustMatchTrue()
			//{
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);

			//	let testItem = new viewSOC.IdentityMatch(null, resultTypeNameVal);
			//	testItem.AllMustMatch = true;
			//	this.isTrue(testItem.isMatch(identityItem));

			//}

			//public isMatch_ResultType_Interface_Match_AllMustMatchFalse()
			//{
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);

			//	let testItem = new viewSOC.IdentityMatch(null, resultTypeNameVal);
			//	testItem.AllMustMatch = false;
			//	this.isTrue(testItem.isMatch(identityItem));

			//}

			//public isMatch_ResultType_Interface_NotMatch_AllMustMatchTrue()
			//{
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface2;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);

			//	let testItem = new viewSOC.IdentityMatch(null, resultTypeNameVal);
			//	testItem.AllMustMatch = true;
			//	this.isFalse(testItem.isMatch(identityItem));

			//}

			//public isMatch_ResultType_Interface_NotMatch_AllMustMatchFalse()
			//{
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface2;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);

			//	let testItem = new viewSOC.IdentityMatch(null, resultTypeNameVal);
			//	testItem.AllMustMatch = false;
			//	this.isFalse(testItem.isMatch(identityItem));

			//}

			//public isMatch_AllSearchParameters_Identical_AllMustMatchTrue()
			//{
			//	const idval = 'ID';
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval, resultTypeNameVal);
			//	testItem.AllMustMatch = true;
			//	this.isTrue(testItem.isMatch(identityItem));
			//}

			//public isMatch_AllSearchParameters_IDMismatch_AllMustMatchTrue()
			//{
			//	const idval = 'ID';
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval + 'DIFFERENT', resultTypeNameVal);
			//	testItem.AllMustMatch = true;
			//	this.isFalse(testItem.isMatch(identityItem));
			//}
		

			//public isMatch_AllSearchParameters_ResultTypeMismatch_AllMustMatchTrue()
			//{
			//	const idval = 'ID';
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval, resultTypeNameVal + 'DIFFERENT');
			//	testItem.AllMustMatch = true;
			//	this.isFalse(testItem.isMatch(identityItem));
			//}

			//public isMatch_AllSearchParameters_Identical_AllMustMatchFalse()
			//{
			//	const idval = 'ID';
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval, resultTypeNameVal);
			//	testItem.AllMustMatch = false;
			//	this.isTrue(testItem.isMatch(identityItem));
			//}

			//public isMatch_AllSearchParameters_IDOnlyMatch_AllMustMatchFalse()
			//{
			//	const idval = 'ID';
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval, resultTypeNameVal + 'DIFFERENT');
			//	testItem.AllMustMatch = false;
			//	this.isTrue(testItem.isMatch(identityItem));
			//}

			//public isMatch_AllSearchParameters_ReturnTypeMatch_AllMustMatchFalse()
			//{
			//	const idval = 'ID';
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval + 'DIFFERENT', resultTypeNameVal);
			//	testItem.AllMustMatch = false;
			//	this.isTrue(testItem.isMatch(identityItem));
			//}

			//public isMatch_AllSearchParameters_NoMatch_AllMustMatchFalse()
			//{
			//	const idval = 'ID';
			//	const resultTypeNameVal = DataForTests.InterfaceID_TestInterface1;

			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestClassWithInterface1);
			//	identityItem.ID = idval;

			//	let testItem = new viewSOC.IdentityMatch(idval + 'DIFFERENT', resultTypeNameVal + 'DIFFERENT');
			//	testItem.AllMustMatch = false;
			//	this.isFalse(testItem.isMatch(identityItem));
			//}

			//public isMatch_Callback_NoSearchCriteria_Match()
			//{
			//	const valueField = 'value';
			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestConstructorWithTwoParameters,
			//		['ID', valueField]);

			//	let called = false;
			//	let testItem = new viewSOC.IdentityMatch(null, null, false, 
			//		(item) => { 
			//			called = true;
			//			return (<DataForTests.TestConstructorWithTwoParameters>item).Value === valueField; 
			//		});
			//	this.isTrue(testItem.isMatch(identityItem));
			//	this.isTrue(called);
			//}

			//public isMatch_Callback_NoSearchCriteria_NoMatch()
			//{
			//	const valueField = 'value';
			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestConstructorWithTwoParameters,
			//		['ID', valueField]);

			//	let called = false;
			//	let testItem = new viewSOC.IdentityMatch(null, null, false, 
			//		(item) => { 
			//			called = true;
			//			return (<DataForTests.TestConstructorWithTwoParameters>item).Value === valueField + 'DIFFERENT'; 
			//		});
			//	this.isFalse(testItem.isMatch(identityItem));
			//	this.isTrue(called);
			//}

			//public isMatch_Callback_SearchIDSuccess_Match()
			//{
			//	const idval = 'ID';
			//	const valueField = 'value';
			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestConstructorWithTwoParameters,
			//		[idval, valueField]);

			//	let called = false;
			//	let testItem = new viewSOC.IdentityMatch(idval, null, false, 
			//		(item) => { 
			//			called = true;
			//			return (<DataForTests.TestConstructorWithTwoParameters>item).Value === valueField; 
			//		});
			//	this.isTrue(testItem.isMatch(identityItem));
			//	this.isTrue(called);
			//}

			//public isMatch_Callback_SearchIDFail_DoesNotUseCallback()
			//{
			//	const idval = 'ID';
			//	const valueField = 'value';
			//	let typeManager = DataForTests.createFullTypeManagerForIdentities();
			//	let identityItem = <viewSOC.IIdentity>typeManager.create(DataForTests.TestConstructorWithTwoParameters,
			//		[idval, valueField]);

			//	let called = false;
			//	let testItem = new viewSOC.IdentityMatch(idval + 'DIFFERENT', null, false, 
			//		(item) => { 
			//			called = true;
			//			return (<DataForTests.TestConstructorWithTwoParameters>item).Value === valueField; 
			//		});
			//	this.isFalse(testItem.isMatch(identityItem));
			//	this.isFalse(called);
			//}

			//public isMatch_ID_OR_anotherID_Match()
			//{
			//	const idval1 = 'ID1';
			//	const idval2 = 'ID2';

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval2;

			//	let testItem = new viewSOC.IdentityMatch(idval1);
			//	testItem.Or = new viewSOC.IdentityMatch(idval2);

			//	this.isTrue(testItem.isMatch(identityItem));

			//}

			//public isMatch_ID_OR_anotherID_NoMatch()
			//{
			//	const idval1 = 'ID1';
			//	const idval2 = 'ID2';
			//	const idval3 = 'ID3';

			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	identityItem.ID = idval3;

			//	let testItem = new viewSOC.IdentityMatch(idval1);
			//	testItem.Or = new viewSOC.IdentityMatch(idval2);

			//	this.isFalse(testItem.isMatch(identityItem));

			//}


			//public isMatch_NoCriteriaSupplied_Fail()
			//{
			//	let identityItem = new DataForTests.ImplementationOfIIdentity();
			//	let testItem = new viewSOC.IdentityMatch();

			//	this.throws(()=> { testItem.isMatch(identityItem); });
			//}

		}
	}
}