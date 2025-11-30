/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />

/// <reference path="../../../../Scripts/Version Differences/Base DifferenceResult Classes.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResultsFactory.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/PropertyDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/ListOfDifferenceResults.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Entity/EntityDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Entity/NullEntitiesDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Entity/TypeMismatchDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/BaseTreeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Tree/NoChangeTreeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Tree/AdditionTreeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Tree/DeletionTreeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Tree/Move/MoveFromTreeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Tree/Move/MoveToTreeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/BooleanDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/DateTimeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/DoubleDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/EnumeratedStringDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/EnumeratedTypeDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/FreeFormStringDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/IntegerDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/ListOfStringsDifferenceResult.ts" />
/// <reference path="../../../../Scripts/Version Differences/DiffResults/Value/DefinitionNameDifferenceResult.ts" />

namespace Tests.VersionDiff.DiffResults
{
	export namespace FactoryTests
	{
		export class TestHandler extends VersionDifferences.DiffResultFactoryHandler
		{
			public create(typeName: string): VersionDifferences.BaseDifferenceResult
			{
				if (typeName === "TestHandler")
					return new TestDiffResult();
				else
					return null;
			}
		}
		export class TestDiffResult extends VersionDifferences.BaseDifferenceResult
		{
			public intvalue: Number;

			public populate(source: Object, factory: VersionDifferences.DiffResultsFactory)
			{
				super.populate(source, factory);
				this.intvalue = source['somevalue'];
			}
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public checkDefault()
			{
				this.isNotNull(VersionDifferences.DiffResultsFactory.Default);
			}

			public register()
			{
				let testItem = new VersionDifferences.DiffResultsFactory();
				this.isFalse(testItem.isRegistered("TestClass"));
				testItem.register("TestClass", TestDiffResult);
				this.isTrue(testItem.isRegistered("TestClass"));

			}

			public defineStatic()
			{
				let testItem = VersionDifferences.DiffResultsFactory.Default;
				this.isFalse(testItem.isRegistered("TestClass"));
				VersionDifferences.DiffResultsFactory.define("TestClass", TestDiffResult);
				this.isTrue(testItem.isRegistered("TestClass"));

			}

			public registerHandler_andCreate()
			{
				let testItem = new VersionDifferences.DiffResultsFactory();
				this.throws(()=> testItem.create("TestHandler"));
				testItem.registerHandler(new TestHandler());
				let result;
				this.doesNotThrow(()=> result = testItem.create("TestHandler"));
				this.isNotNull(result);
				this.isTrue(result instanceof TestDiffResult);

			}

			public defineHandler_andCreate()
			{
				let testItem = VersionDifferences.DiffResultsFactory.Default;
				this.throws(()=> testItem.create("TestHandler"));
				VersionDifferences.DiffResultsFactory.defineHandler(new TestHandler());
				let result;
				this.doesNotThrow(()=> result = testItem.create("TestHandler"));
				this.isNotNull(result);
				this.isTrue(result instanceof TestDiffResult);

			}

			public create_Success()
			{
				let testItem = new VersionDifferences.DiffResultsFactory();
				testItem.register("TestClass", TestDiffResult);
				let result;
				this.doesNotThrow(()=> result = testItem.create("TestClass"));
				this.isNotNull(result);
				this.isTrue(result instanceof TestDiffResult);
			}

			public create_TypeNameNotRegistered_Error()
			{
				let testItem = new VersionDifferences.DiffResultsFactory();
				let result;
				this.throws(()=> result = testItem.create("TestClass"));
			}

			public convert_Success()
			{
				let obj =
					{
						$type: 'TestClass',
						CPC: false,
						somevalue: 10
					};
				let testItem = new VersionDifferences.DiffResultsFactory();
				testItem.register("TestClass", TestDiffResult);
				let result;
				this.doesNotThrow(()=> result = testItem.convert(obj));
				this.isNotNull(result);
				this.isTrue(result instanceof TestDiffResult);
				let typedResult = <TestDiffResult>result;
				this.areIdentical('TestClass', typedResult.$type);
				this.isFalse(typedResult.HasChildrenWithPropertyChanges);
				this.areIdentical(10, typedResult.intvalue);

			}

			public convert_TypeNameNotRegistered_Error()
			{
				let obj =
					{
						$type: 'TestClass',
						CPC: false,
						somevalue: 10
					};
				let testItem = new VersionDifferences.DiffResultsFactory();
				let result;
				this.throws(()=> result = testItem.convert(obj));
			}

			public convert_Array_Success()
			{
				let arr =
					[
						{
						$type: 'TestClass',
						CPC: false,
						somevalue: 10
						},
						{
						$type: 'TestClass',
						CPC: true,
						somevalue: 20
						}
					];
				let testItem = new VersionDifferences.DiffResultsFactory();
				testItem.register("TestClass", TestDiffResult);
				let result;
				this.doesNotThrow(()=> result = testItem.convert(arr));
				this.isNotNull(result);
				this.isTrue(result instanceof VersionDifferences.ListOfDifferenceResults);
				let typedResult = <VersionDifferences.ListOfDifferenceResults> result;
				this.isNotNull(typedResult.List);
				this.areIdentical(2, typedResult.List.length);
				this.isNotNull(typedResult.List[0]);
				this.isTrue(typedResult.List[0] instanceof TestDiffResult);
				let typedResult0 = <TestDiffResult>typedResult.List[0];
				this.areIdentical('TestClass', typedResult0.$type);
				this.isFalse(typedResult0.HasChildrenWithPropertyChanges);
				this.areIdentical(10, typedResult0.intvalue);
				this.isNotNull(typedResult.List[1]);
				this.isTrue(typedResult.List[1] instanceof TestDiffResult);
				let typedResult1 = <TestDiffResult>typedResult.List[1];
				this.areIdentical('TestClass', typedResult1.$type);
				this.isTrue(typedResult1.HasChildrenWithPropertyChanges);
				this.areIdentical(20, typedResult1.intvalue);

			}
		}
	}
}