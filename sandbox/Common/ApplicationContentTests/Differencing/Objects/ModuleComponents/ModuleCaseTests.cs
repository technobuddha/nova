using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.ModuleComponents
{
	[TestClass]
	public class ModuleCaseTests
	{
//--- support functions --------------------------------------
		public ModuleCaseTests()
		{
		}

		/// <summary>
		/// Creates a ModuleCase with initial When ConditionBlocks and Otherwise components.
		/// </summary>
		/// <remarks>
		/// Each When clause will have the same ConditionExpression and 1 child Note component.
		/// </remarks>
		/// <param name="numWhenClauses"></param>
		/// <param name="numOtherwiseComponents"></param>
		/// <returns></returns>
		private ModuleCase CreateDefaultModuleCase(int numWhenClauses = 0, int numOtherwiseComponents = 0)
		{
			Guid id = Guid.NewGuid();
			ModuleCase moduleCase = new ModuleCase() { ID = id };
			for (int i = 0; i < numWhenClauses; i++)
			{
				AddWhenConditionBlock(moduleCase, 1);
			}
			if (numOtherwiseComponents > 0)
			{
				moduleCase.Otherwise = new List<ModuleComponent>();
				for (int i = 0; i < numOtherwiseComponents; i++)
				{
					AddChildNotes(moduleCase.Otherwise, numOtherwiseComponents);
				}
			}
			return moduleCase;
		}

		/// <summary>
		/// Creates a When clause with unique ID and a fixed condition.
		/// Optionally adds children that are all Notes.
		/// </summary>
		/// <param name="moduleCase"></param>
		/// <param name="numChildNotes"></param>
		/// <returns>The When clause Condiiton Block.</returns>
		private ConditionBlock AddWhenConditionBlock(ModuleCase moduleCase, int numChildNotes)
		{
			ConditionBlock when = new ConditionBlock();
			when.ID = Guid.NewGuid();
			when.Condition = new ConditionExpression(_defaultWhenVariable, _defaultWhenOperator);
			AddChildNotes(when.ConditionContents, numChildNotes);
			moduleCase.When.Add(when);
			return when;
		}

		private string _defaultWhenVariable = "VARIABLE";
		private ConditionOperator _defaultWhenOperator = ConditionOperator.EMPTY;

		/// <summary>
		/// Creates Note components and adds them to the children list.
		/// </summary>
		/// <param name="children"></param>
		/// <param name="numberToAdd"></param>
		private void AddChildNotes(List<ModuleComponent> children, int numberToAdd)
		{
			for (int i = 0; i < numberToAdd; i++)
			{
				Note note = new Note(_noteTextPrefix + (i + 1).ToString());
				note.ID = Guid.NewGuid();
				children.Add(note);
			}
		}
		private string _noteTextPrefix = "Note";

		private IEntitySource CheckWhenConditionBlock<T>(ModuleCase moduleCase, IList<IEntitySource> childrenOfEntitySource,
			int whenBlockIndex, int childOfWhenBlockIndex, int childOfWhenBlockCount)
			where T: ModuleComponent
		{
			Assert.IsTrue(whenBlockIndex <  moduleCase.When.Count);
			Assert.IsTrue(childOfWhenBlockIndex < moduleCase.When[whenBlockIndex].ConditionContents.Count);
			Assert.IsTrue(whenBlockIndex < childrenOfEntitySource.Count);
			Assert.IsTrue(childOfWhenBlockIndex < ((IEntitySourceWithChildren)childrenOfEntitySource[whenBlockIndex]).ChildrenEntitySources.Count);
			Assert.AreEqual(childOfWhenBlockCount, ((IEntitySourceWithChildren)childrenOfEntitySource[whenBlockIndex]).ChildrenEntitySources.Count);
			Assert.IsInstanceOfType(childrenOfEntitySource[whenBlockIndex].Entity, typeof(ConditionBlock));
			IEntitySource childEntityAtIndex = ((IEntitySourceWithChildren) childrenOfEntitySource[whenBlockIndex]).ChildrenEntitySources[childOfWhenBlockIndex];
			CheckEntitySourceOfChildEntity<T>(moduleCase.When[whenBlockIndex].ConditionContents[childOfWhenBlockIndex], 
				childEntityAtIndex);
			return childEntityAtIndex;

		}

		private IEntitySource CheckOtherwiseBlock<T>(ModuleCase moduleCase, IList<IEntitySource> childrenOfEntitySource,
			int otherwiseBlockIndex, int childOfOtherwiseBlockIndex, int childOfWhenBlockCount)
			where T: ModuleComponent
		{
			Assert.IsTrue(otherwiseBlockIndex <  moduleCase.Otherwise.Count);
			Assert.IsTrue(otherwiseBlockIndex < childrenOfEntitySource.Count);
			Assert.IsInstanceOfType(childrenOfEntitySource[otherwiseBlockIndex], typeof(IEntitySourceWithChildren));
			Assert.IsTrue(childOfOtherwiseBlockIndex < ((IEntitySourceWithChildren)childrenOfEntitySource[otherwiseBlockIndex]).ChildrenEntitySources.Count);
			Assert.AreEqual(childOfWhenBlockCount, ((IEntitySourceWithChildren)childrenOfEntitySource[otherwiseBlockIndex]).ChildrenEntitySources.Count);
			Assert.AreEqual("OtherwiseBlock", ((IIdentityEntitySource)childrenOfEntitySource[otherwiseBlockIndex]).EntityName);
			IEntitySource childEntityAtIndex = ((IEntitySourceWithChildren)childrenOfEntitySource[otherwiseBlockIndex]).ChildrenEntitySources[childOfOtherwiseBlockIndex];
			CheckEntitySourceOfChildEntity<T>(moduleCase.Otherwise[childOfOtherwiseBlockIndex], childEntityAtIndex);
			return childEntityAtIndex;

		}


		private void CheckEntitySourceOfChildEntity<T>(object actualChildEntity, IEntitySource entitySourceOfChildEntity)
			where T: ModuleComponent
		{
//			Assert.IsInstanceOfType(actualChildEntity, typeof(T));
//			Assert.IsInstanceOfType(entitySourceOfChildEntity, typeof(IIdentityEntitySource));
			Assert.AreSame(actualChildEntity, entitySourceOfChildEntity.Entity);
			Assert.AreEqual(typeof(T).Name, ((IIdentityEntitySource)entitySourceOfChildEntity).EntityName);
			Assert.AreEqual(((T)actualChildEntity).ID.ToString(), ((IIdentityEntitySource)entitySourceOfChildEntity).Key);
		}


// -- test cases ------------------------------------
		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void Differences_ConfirmPropertySources()
		{
			ModuleCase original = CreateDefaultModuleCase();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				typeof(ModuleCaseEntitySourceMaker), null, true);

			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(EntityDifferenceDetector), 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneWhenWithOneNote()
		{
			ModuleCase original = CreateDefaultModuleCase(1);	

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				typeof(ModuleCaseEntitySourceMaker), null, true);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			Assert.AreSame(original, entitySource.Entity);
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> children = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(children);
			Assert.AreEqual(1, children.Count);
			Assert.IsInstanceOfType(children[0].Entity, typeof(WhenCondition));
			Assert.IsTrue(((WhenCondition)children[0].Entity).EqualsConditionBlock(original.When[0]));
			CheckWhenConditionBlock<Note>(original, children, 0, 0, 1);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_TwoWhenWithOneNote()
		{
			ModuleCase original = CreateDefaultModuleCase(2);	

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				typeof(ModuleCaseEntitySourceMaker), null, true);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			Assert.AreSame(original, entitySource.Entity);
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> children = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(children);
			Assert.AreEqual(2, children.Count);
			Assert.IsInstanceOfType(children[0].Entity, typeof(WhenCondition));
			Assert.IsTrue(((WhenCondition)children[0].Entity).EqualsConditionBlock(original.When[0]));
			CheckWhenConditionBlock<Note>(original, children, 0, 0, 1);
			CheckWhenConditionBlock<Note>(original, children, 1, 0, 1);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneOtherwiseWithOneNote()
		{
			ModuleCase original = CreateDefaultModuleCase(0, 1);	

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				typeof(ModuleCaseEntitySourceMaker), null, true);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			Assert.AreSame(original, entitySource.Entity);
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> children = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(children);
			Assert.AreEqual(1, children.Count);

			CheckOtherwiseBlock<Note>(original, children, 0, 0, 1);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneWhenWithChildModuleCaseWithOneWhen()
		{
			ModuleCase original = CreateDefaultModuleCase(0);
			ConditionBlock when = AddWhenConditionBlock(original, 0);
			ModuleCase childOfWhenModuleCase = CreateDefaultModuleCase(1);
			when.ConditionContents.Add(childOfWhenModuleCase);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				typeof(ModuleCaseEntitySourceMaker), null, true);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			Assert.AreSame(original, entitySource.Entity);
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> children = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(children);
			Assert.AreEqual(1, children.Count);
			Assert.IsInstanceOfType(children[0].Entity, typeof(WhenCondition));
			Assert.IsTrue(((WhenCondition)children[0].Entity).EqualsConditionBlock(original.When[0]));
			IEntitySource entitySourceForChildModuleCase =
				CheckWhenConditionBlock<ModuleCase>(original, children, 0, 0, 1);
			Assert.IsInstanceOfType(entitySourceForChildModuleCase, typeof(IEntitySourceWithChildren));
			IList<IEntitySource> childrenOfChildOfWhenModuleCase =
				((IEntitySourceWithChildren)entitySourceForChildModuleCase).ChildrenEntitySources;
			Assert.IsNotNull(childrenOfChildOfWhenModuleCase);
			Assert.AreEqual(1, childrenOfChildOfWhenModuleCase.Count);
			CheckWhenConditionBlock<Note>(childOfWhenModuleCase, childrenOfChildOfWhenModuleCase, 0, 0, 1);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_OneChildModuleCaseInOtherwise()
		{
			ModuleCase original = CreateDefaultModuleCase(0);
			ModuleCase childOfWhenModuleCase = CreateDefaultModuleCase(1);
			original.Otherwise = new List<ModuleComponent>();
			original.Otherwise.Add(childOfWhenModuleCase);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString(),
				typeof(ModuleCaseEntitySourceMaker), null, true);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			Assert.AreSame(original, entitySource.Entity);
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> children = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(children);
			Assert.AreEqual(1, children.Count);
			IEntitySource entitySourceForChildModuleCase = 
				CheckOtherwiseBlock<ModuleCase>(original, children, 0, 0, 1);
			Assert.IsInstanceOfType(entitySourceForChildModuleCase, typeof(IEntitySourceWithChildren));
			IList<IEntitySource> childrenOfChildOfOtherwiseModuleCase =
				((IEntitySourceWithChildren)entitySourceForChildModuleCase).ChildrenEntitySources;
			Assert.IsNotNull(childrenOfChildOfOtherwiseModuleCase);
			Assert.AreEqual(1, childrenOfChildOfOtherwiseModuleCase.Count);
			CheckWhenConditionBlock<Note>(childOfWhenModuleCase, childrenOfChildOfOtherwiseModuleCase, 0, 0, 1);
		}
	}
}
