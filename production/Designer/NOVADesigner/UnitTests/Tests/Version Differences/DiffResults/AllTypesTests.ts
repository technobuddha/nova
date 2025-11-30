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
	export namespace AllTypesTests
	{
		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public PropertyDifferenceResult_NoDifferences()
			{
				let obj =
				{
					$type: 'Property',
					CPC: false,
					Property: 'PropertyName',
					Differences: []
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.PropertyDifferenceResult);
				let typedTestItem = <VersionDifferences.PropertyDifferenceResult>testItem;
				this.areIdentical('Property', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNotNull(typedTestItem.Differences);
				this.areIdentical(0, typedTestItem.Differences.length);
			}

			public PropertyDifferenceResult_NullDifferences()
			{
				let obj =
				{
					$type: 'Property',
					CPC: false,
					Property: 'PropertyName',
	//				Differences: []
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.PropertyDifferenceResult);
				let typedTestItem = <VersionDifferences.PropertyDifferenceResult>testItem;
				this.areIdentical('Property', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNotNull(typedTestItem.Differences);
				this.areIdentical(0, typedTestItem.Differences.length);
			}
			public PropertyDifferenceResult_TwoDifferences()
			{
				let obj =
				{
					$type: 'Property',
					CPC: false,
					Property: 'PropertyName',
					Differences: [
						{
							$type: 'Value.Boolean',
							CPC: false,
							DifferenceType: 0,
							Value: true
						},
						{
							$type: 'Value.Integer',
							CPC: false,
							DifferenceType: 0,
							Value: 10
						}]
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.PropertyDifferenceResult);
				let typedTestItem = <VersionDifferences.PropertyDifferenceResult>testItem;
				this.areIdentical('Property', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNotNull(typedTestItem.Differences);
				this.areIdentical(2, typedTestItem.Differences.length);
				this.areIdentical('Value.Boolean', typedTestItem.Differences[0].$type);
				this.areIdentical('Value.Integer', typedTestItem.Differences[1].$type);
			}

			public ListOfDifferenceResults()
			{
				let arr =
				[
					{
						$type: 'Value.Boolean',
						CPC: false,
						DifferenceType: 0,
						Value: true
					},
					{
						$type: 'Value.Integer',
						CPC: false,
						DifferenceType: 0,
						Value: 10
					}
				];
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(arr);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.ListOfDifferenceResults);
				let typedTestItem = <VersionDifferences.ListOfDifferenceResults>testItem;
				this.areIdentical('ListOfDifferenceResults', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNotNull(typedTestItem.List);
				this.areIdentical(2, typedTestItem.List.length);
				this.areIdentical('Value.Boolean', typedTestItem.List[0].$type);
				this.areIdentical('Value.Integer', typedTestItem.List[1].$type);
			}
			public EntityDifferenceResult_NoChildren()
			{
				let obj =
				{
					$type: 'Entity.ABC',
					CPC: false,
					EntityName: 'ABC',
					Key: '100',
					PropertyDifferenceResults: []
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.EntityDifferenceResult);
				let typedTestItem = <VersionDifferences.EntityDifferenceResult>testItem;
				this.areIdentical('Entity.ABC', typedTestItem.$type);
				this.areIdentical('ABC', typedTestItem.EntityName);
				this.areIdentical('100', typedTestItem.Key);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNotNull(typedTestItem.PropertyDifferenceResults);
				this.areIdentical(0, typedTestItem.PropertyDifferenceResults.length);
			}
			public EntityDifferenceResult_NullChildren()
			{
				let obj =
				{
					$type: 'Entity.ABC',
					CPC: false,
					EntityName: 'ABC',
					Key: '100',
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.EntityDifferenceResult);
				let typedTestItem = <VersionDifferences.EntityDifferenceResult>testItem;
				this.areIdentical('Entity.ABC', typedTestItem.$type);
				this.areIdentical('ABC', typedTestItem.EntityName);
				this.areIdentical('100', typedTestItem.Key);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNotNull(typedTestItem.PropertyDifferenceResults);
				this.areIdentical(0, typedTestItem.PropertyDifferenceResults.length);
			}
			public EntityDifferenceResult_TwoChildren()
			{
				let obj =
				{
					$type: 'Entity.ABC',
					CPC: false,
					EntityName: 'ABC',
					Key: '100',
					PropertyDifferenceResults: [
						{
							$type: 'Property',
							CPC: false,
							Property: 'PropertyName1',
							Differences: []
						},
						{
							$type: 'Property',
							CPC: false,
							Property: 'PropertyName2',
							Differences: []
						}
					]
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.EntityDifferenceResult);
				let typedTestItem = <VersionDifferences.EntityDifferenceResult>testItem;
				this.areIdentical('Entity.ABC', typedTestItem.$type);
				this.areIdentical('ABC', typedTestItem.EntityName);
				this.areIdentical('100', typedTestItem.Key);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNotNull(typedTestItem.PropertyDifferenceResults);
				this.areIdentical(2, typedTestItem.PropertyDifferenceResults.length);
				this.areIdentical('Property', typedTestItem.PropertyDifferenceResults[0].$type);
				this.areIdentical('PropertyName1', (<VersionDifferences.PropertyDifferenceResult>typedTestItem.PropertyDifferenceResults[0]).Property);
				this.areIdentical('Property', typedTestItem.PropertyDifferenceResults[1].$type);
				this.areIdentical('PropertyName2', (<VersionDifferences.PropertyDifferenceResult>typedTestItem.PropertyDifferenceResults[1]).Property);
			}

			public NullEntitiesDifferenceResult()
			{
				let obj =
				{
					$type: 'Null',
					CPC: false,
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.NullEntitiesDifferenceResult);
				let typedTestItem = <VersionDifferences.NullEntitiesDifferenceResult>testItem;
				this.areIdentical('Null', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);

			}
			public TypeMismatchDifferenceResult()
			{
				let obj =
				{
					$type: 'DifferentTypes',
					CPC: false,
					OriginalType: 'Type1',
					RevisionType: 'Type2'
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.TypeMismatchDifferenceResult);
				let typedTestItem = <VersionDifferences.TypeMismatchDifferenceResult>testItem;
				this.areIdentical('DifferentTypes', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical('Type1', typedTestItem.OriginalType);
				this.areIdentical('Type2', typedTestItem.RevisionType);
			}
			public NoChangeTreeDifferenceResult_NoResults_NoParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.NoChange',
					CPC: false,
					ParentKey: null,
					EntityDifferenceResult: null
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.NoChangeTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.NoChangeTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.NoChange', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNull(typedTestItem.ParentKey);
				this.isNull(typedTestItem.EntityDifferenceResult);
			}
			public NoChangeTreeDifferenceResult_EntityResults_ParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.NoChange',
					CPC: false,
					ParentKey: '200',
					EntityDifferenceResult: 
						{
							$type: 'Entity.ABC',
							CPC: false,
							EntityName: 'ABC',
							Key: '100',
							PropertyDifferenceResults: []
						}
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.NoChangeTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.NoChangeTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.NoChange', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical('200', typedTestItem.ParentKey);
				this.isNotNull(typedTestItem.EntityDifferenceResult);
				this.isTrue(typedTestItem.EntityDifferenceResult instanceof VersionDifferences.EntityDifferenceResult);
			}

			public AdditionTreeDifferenceResult_NoResults_NoParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.Addition',
					CPC: false,
					ParentKey: null,
					EntityDifferenceResult: null
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.AdditionTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.AdditionTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.Addition', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNull(typedTestItem.ParentKey);
				this.isNull(typedTestItem.EntityDifferenceResult);
			}
			public AdditionTreeDifferenceResult_EntityResults_ParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.Addition',
					CPC: false,
					ParentKey: '200',
					EntityDifferenceResult: 
						{
							$type: 'Entity.ABC',
							CPC: false,
							EntityName: 'ABC',
							Key: '100',
							PropertyDifferenceResults: []
						}
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.AdditionTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.AdditionTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.Addition', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical('200', typedTestItem.ParentKey);
				this.isNotNull(typedTestItem.EntityDifferenceResult);
				this.isTrue(typedTestItem.EntityDifferenceResult instanceof VersionDifferences.EntityDifferenceResult);
			}

			public DeletionTreeDifferenceResult_NoResults_NoParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.Deletion',
					CPC: false,
					ParentKey: null,
					EntityDifferenceResult: null
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.DeletionTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.DeletionTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.Deletion', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNull(typedTestItem.ParentKey);
				this.isNull(typedTestItem.EntityDifferenceResult);
			}
			public DeletionTreeDifferenceResult_EntityResults_ParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.Deletion',
					CPC: false,
					ParentKey: '200',
					EntityDifferenceResult: 
						{
							$type: 'Entity.ABC',
							CPC: false,
							EntityName: 'ABC',
							Key: '100',
							PropertyDifferenceResults: []
						}
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.DeletionTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.DeletionTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.Deletion', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical('200', typedTestItem.ParentKey);
				this.isNotNull(typedTestItem.EntityDifferenceResult);
				this.isTrue(typedTestItem.EntityDifferenceResult instanceof VersionDifferences.EntityDifferenceResult);
			}
			public MoveFromTreeDifferenceResult_NoResults_NoParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.MoveFrom',
					CPC: false,
					ParentKey: null,
					EntityDifferenceResult: null
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.MoveFromTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.MoveFromTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.MoveFrom', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNull(typedTestItem.ParentKey);
				this.isNull(typedTestItem.EntityDifferenceResult);
			}
			public MoveFromTreeDifferenceResult_EntityResults_ParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.MoveFrom',
					CPC: false,
					ParentKey: '200',
					EntityDifferenceResult: 
						{
							$type: 'Entity.ABC',
							CPC: false,
							EntityName: 'ABC',
							Key: '100',
							PropertyDifferenceResults: []
						}
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.MoveFromTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.MoveFromTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.MoveFrom', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical('200', typedTestItem.ParentKey);
				this.isNotNull(typedTestItem.EntityDifferenceResult);
				this.isTrue(typedTestItem.EntityDifferenceResult instanceof VersionDifferences.EntityDifferenceResult);
			}

			public MoveToTreeDifferenceResult_NoResults_NoParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.MoveTo',
					CPC: false,
					ParentKey: null,
					EntityDifferenceResult: null
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.MoveToTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.MoveToTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.MoveTo', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.isNull(typedTestItem.ParentKey);
				this.isNull(typedTestItem.EntityDifferenceResult);
			}
			public MoveToTreeDifferenceResult_EntityResults_ParentKey()
			{
				let obj =
				{
					$type: 'TreeNode.MoveTo',
					CPC: false,
					ParentKey: '200',
					EntityDifferenceResult: 
						{
							$type: 'Entity.ABC',
							CPC: false,
							EntityName: 'ABC',
							Key: '100',
							PropertyDifferenceResults: []
						}
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.MoveToTreeDifferenceResult);
				let typedTestItem = <VersionDifferences.MoveToTreeDifferenceResult>testItem;
				this.areIdentical('TreeNode.MoveTo', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical('200', typedTestItem.ParentKey);
				this.isNotNull(typedTestItem.EntityDifferenceResult);
				this.isTrue(typedTestItem.EntityDifferenceResult instanceof VersionDifferences.EntityDifferenceResult);
			}

			public BooleanDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.Boolean',
					CPC: false,
					DifferenceType: 0,
					Original: true,
					Revision: true
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.BooleanDifferenceResult);
				let typedTestItem = <VersionDifferences.BooleanDifferenceResult>testItem;
				this.areIdentical('Value.Boolean', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Unchanged, typedTestItem.DifferenceType);
				this.areIdentical(true, typedTestItem.Original);
				this.areIdentical(true, typedTestItem.Revision);
			}
			public DateTimeDifferenceResult()
			{
				let testDate = new Date(2000, 1, 1, 0, 0, 0);
				let jsonTestDate = JSON.stringify(testDate);
				let obj =
				{
					$type: 'Value.DateTime',
					CPC: false,
					DifferenceType: 0,
					Original: jsonTestDate,
					Revision: jsonTestDate
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.DateTimeDifferenceResult);
				let typedTestItem = <VersionDifferences.DateTimeDifferenceResult>testItem;
				this.areIdentical('Value.DateTime', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Unchanged, typedTestItem.DifferenceType);
				this.isTrue(typedTestItem.Original instanceof Date);
				this.isTrue(typedTestItem.Revision instanceof Date);
				this.areIdentical(testDate.toISOString(), typedTestItem.Original.toISOString());
				this.areIdentical(testDate.toISOString(), typedTestItem.Revision.toISOString());
			}
			public DoubleDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.Double',
					CPC: true,
					DifferenceType: 1,
					Original: 1.5,
					Revision: 100
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.DoubleDifferenceResult);
				let typedTestItem = <VersionDifferences.DoubleDifferenceResult>testItem;
				this.areIdentical('Value.Double', typedTestItem.$type);
				this.isTrue(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Changed, typedTestItem.DifferenceType);
				this.areIdentical(1.5, typedTestItem.Original);
				this.areIdentical(100, typedTestItem.Revision);
			}
			public EnumeratedStringDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.Enumerated.String',
					CPC: false,
					DifferenceType: 0,
					Original: "A",
					Revision: "A"
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.EnumeratedStringDifferenceResult);
				let typedTestItem = <VersionDifferences.EnumeratedStringDifferenceResult>testItem;
				this.areIdentical('Value.Enumerated.String', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Unchanged, typedTestItem.DifferenceType);
				this.areIdentical("A", typedTestItem.Original);
				this.areIdentical("A", typedTestItem.Revision);
			}
			public EnumeratedTypeDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.Enumerated.Type',
					CPC: false,
					DifferenceType: 0,
					Original: 5,
					Revision: 5,
					EnumeratedTypeName: 'TYPENAME'
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.EnumeratedTypeDifferenceResult);
				let typedTestItem = <VersionDifferences.EnumeratedTypeDifferenceResult>testItem;
				this.areIdentical('Value.Enumerated.Type', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Unchanged, typedTestItem.DifferenceType);
				this.areIdentical(5, typedTestItem.Original);
				this.areIdentical(5, typedTestItem.Revision);
				this.areIdentical('TYPENAME', typedTestItem.EnumeratedTypeName);
			}
			public FreeFormStringDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.String.FreeForm',
					CPC: false,
					DifferenceType: 1,
					Original: "Hi there",
					Revision: "Hello there",
					Parts:[
						{
							Action: "del",
							Text: "Hi"
						},
						{
							Action: "add",
							Text: "Hello"
						},
						{
							Action: "nc",
							Text: " there"
						}
					]
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.FreeFormStringDifferenceResult);
				let typedTestItem = <VersionDifferences.FreeFormStringDifferenceResult>testItem;
				this.areIdentical('Value.String.FreeForm', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Changed, typedTestItem.DifferenceType);
				this.areIdentical("Hi there", typedTestItem.Original);
				this.areIdentical("Hello there", typedTestItem.Revision);
				this.isNotNull(typedTestItem.Parts);
				this.areIdentical(3, typedTestItem.Parts.length);
				this.areIdentical("del", typedTestItem.Parts[0].Action);
				this.areIdentical("add", typedTestItem.Parts[1].Action);
				this.areIdentical("nc", typedTestItem.Parts[2].Action);
				this.areIdentical("Hi", typedTestItem.Parts[0].Text);
				this.areIdentical("Hello", typedTestItem.Parts[1].Text);
				this.areIdentical(" there", typedTestItem.Parts[2].Text);
			}
			public IntegerDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.Integer',
					CPC: false,
					DifferenceType: 0,
					Original: 100,
					Revision: 100
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.IntegerDifferenceResult);
				let typedTestItem = <VersionDifferences.IntegerDifferenceResult>testItem;
				this.areIdentical('Value.Integer', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Unchanged, typedTestItem.DifferenceType);
				this.areIdentical(100, typedTestItem.Original);
				this.areIdentical(100, typedTestItem.Revision);
			}
			public ListOfStringsDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.ListOf(String)',
					CPC: false,
					DifferenceType: 0,
					Original: ["A", "B"],
					Revision: ["A", "B"],
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.ListOfStringsDifferenceResult);
				let typedTestItem = <VersionDifferences.ListOfStringsDifferenceResult>testItem;
				this.areIdentical('Value.ListOf(String)', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Unchanged, typedTestItem.DifferenceType);
				this.areIdentical(2, typedTestItem.Original.length);
				this.areIdentical(2, typedTestItem.Revision.length);
				this.areIdentical("A", typedTestItem.Original[0]);
				this.areIdentical("B", typedTestItem.Original[1]);
				this.areIdentical("A", typedTestItem.Revision[0]);
				this.areIdentical("B", typedTestItem.Revision[1]);
			}
			public DefinitionNameDifferenceResult()
			{
				let obj =
				{
					$type: 'Value.Definition.Name',
					CPC: false,
					DifferenceType: 0,
					Original: "User FirstName",
					Revision: "User FirstName"
				};
				let testItem = VersionDifferences.DiffResultsFactory.Default.convert(obj);
				this.isNotNull(testItem);
				this.isTrue(testItem instanceof VersionDifferences.DefinitionNameDifferenceResult);
				let typedTestItem = <VersionDifferences.DefinitionNameDifferenceResult>testItem;
				this.areIdentical('Value.Definition.Name', typedTestItem.$type);
				this.isFalse(typedTestItem.HasChildrenWithPropertyChanges);
				this.areIdentical(VersionDifferences.DifferenceType.Unchanged, typedTestItem.DifferenceType);
				this.areIdentical("User FirstName", typedTestItem.Original);
				this.areIdentical("User FirstName", typedTestItem.Revision);
			}
		}
	}
}