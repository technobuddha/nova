using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors
{
#if true
	/// <summary>
	/// EntityDifferenceDetector for the root ConditionGroup on a ConditionBlock.
	/// The root ConditionGroup creates a tree from itself and all children.
	/// Any child ConditionGroup uses the normal EntityDifferenceDetector
	/// because the entitysources already have the entire tree of ConditionGroups and Expressions formed.
	/// This only has to go through those, building tree nodes above each Condition.
	/// </summary>
	public class ConditionGroupEntityDifferenceDetector : EntityDifferenceDetector
	{
		public override List<IDifferenceResult> Differences(IEntitySource originalEntitySource, IEntitySource revisionEntitySource, 
			bool includeNoChange, IEntitySourceMakerFactory factory)
		{
			List<IDifferenceResult> result = new List<IDifferenceResult>();
			result.AddRange(base.Differences(originalEntitySource, revisionEntitySource, includeNoChange, factory));

			// now that we are here, the entitysources need to act as normal entities, not as a tree builder.
			EntityList originalEntityList = new EntityList();
			EntityWithChildrenNode originalNode = new EntityWithChildrenNode((IIdentityEntitySource)originalEntitySource);
			originalNode.PopulateChildren((IEntitySourceWithChildren)originalEntitySource);
			originalEntityList.Add(originalNode);
			EntityList revisionEntityList = new EntityList();
			EntityWithChildrenNode revisionNode = new EntityWithChildrenNode((IIdentityEntitySource)revisionEntitySource);
			revisionNode.PopulateChildren((IEntitySourceWithChildren)revisionEntitySource);
			revisionEntityList.Add(revisionNode);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(factory,
				new EntityDifferencesAlgorithm() { IncludeNoChangeInProperties = includeNoChange });
			algorithm.IncludeNoChangeInTrees = true;

			EntityList originalChildList = new EntityList();
			originalChildList.AddRange(originalNode.Children);
			EntityList revisionChildList = new EntityList();
			revisionChildList.AddRange(revisionNode.Children);

			List<BaseTreeDifferenceResult> treeDiffs = algorithm.Differences(originalChildList, revisionChildList);
			PropertyDifferenceResult propertyDiffResult = new PropertyDifferenceResult(nameof(ConditionGroup.Conditions),
				treeDiffs.ToList<IDifferenceResult>());
			result.Add(propertyDiffResult);
			return result;
		}
	}
#else
	/// <summary>
	/// EntityDifferenceDetector for ConditionGroup class.
	/// Selects property DifferenceDetectors based on ConditionGroup.ConditionOperator.
	/// The Operator determines if the ConditionValues field is used.
	/// </summary>
	public class ConditionGroupEntityDifferenceDetector : EntityDifferenceDetector
	{
		public override List<IDifferenceResult> Differences(IEntitySource originalEntitySource, IEntitySource revisionEntitySource, 
			bool includeNoChange, IEntitySourceMakerFactory factory)
		{
			return base.Differences((object)originalEntitySource.Entity, 
				(object)revisionEntitySource.Entity, includeNoChange, factory);
		}

		/// <summary>
		/// Adds the DifferenceResults found after comparing original and revision values.
		/// </summary>
		/// <param name="originalEntity"></param>
		/// <param name="revisionEntity"></param>
		/// <param name="includeNoChange">When true, if there are no differences,
		/// always add a DifferenceResult that indicates it.</param>
		/// <param name="factory">To create EntitySources on child entities.</param>
		/// <returns>A list of 0 or more differences. If IncludeNoChangeInProperties is true,
		/// <returns>A list of 0 or more DifferenceResults. If includeNoChange is true,
		/// and there were no changes, there should be an item reflecting NoChange.</returns>
		public override List<IDifferenceResult> Differences(
			object originalEntity, object revisionEntity, bool includeNoChange,
			IEntitySourceMakerFactory factory)
		{
			ConditionGroup originalGroup = originalEntity as ConditionGroup;
			if (originalGroup == null)
			{
				if (originalEntity is IEntitySource)
					originalGroup = ((IEntitySource)originalEntity).Entity as ConditionGroup;
				if (originalGroup == null)
					throw new ArgumentException(nameof(originalEntity));
			}
			ConditionGroup revisionGroup = revisionEntity as ConditionGroup;
			if (revisionGroup == null)
			{
				if (revisionEntity is IEntitySource)
					revisionGroup = ((IEntitySource)revisionEntity).Entity as ConditionGroup;
				if (revisionGroup == null)
					throw new ArgumentException(nameof(revisionEntity));
			}

			EntityList originalEntityList = ConditionGroupToEntityNodes.Generate(originalGroup);
			EntityList revisionEntityList = ConditionGroupToEntityNodes.Generate(revisionGroup);

			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(factory,
				new EntityDifferencesAlgorithm() { IncludeNoChangeInProperties = includeNoChange });
			algorithm.IncludeNoChangeInTrees = true;
			List<BaseTreeDifferenceResult> result = algorithm.Differences(originalEntityList, revisionEntityList);
			return result.ToList<IDifferenceResult>();
		}
	}

	/// <summary>
	/// Generates a tree of EntityNodes representing the ConditionGroup and ConditionEntity objects
	/// in the tree supplied from the base ConditionGroup.
	/// </summary>
	public class ConditionGroupToEntityNodes
	{
		/// <summary>
		/// Entry point. Generates the tree, with the top level being mapped to the 
		/// ConditionGroup passed in.
		/// </summary>
		/// <param name="conditionGroup"></param>
		/// <returns></returns>
		public static EntityList Generate(ConditionGroup conditionGroup)
		{
			EntityList list = new EntityList();
			ProcessOne(conditionGroup, list, "");
			return list;
		}

		private static void ProcessOne(ConditionGroup conditionGroup, EntityList list, string keyPrefix)
		{
			string key = keyPrefix + ".Group";
			IdentityEntitySourceWithChildren groupSource = new IdentityEntitySourceWithChildren(
				typeof(ConditionGroup).Name, key, conditionGroup, 
				new ConditionGroupEntityDifferenceDetector());
			EntityWithChildrenNode groupNode = new EntityWithChildrenNode(groupSource);
			list.Add(groupNode);
			if (conditionGroup.Conditions != null)
				foreach (var condition in conditionGroup.Conditions)
					if (condition is ConditionGroup)
						ProcessOne((ConditionGroup)condition, list, key);
					else
					{
						IdentityEntitySource expressionSource = new IdentityEntitySource(
							typeof(ConditionExpression).Name, key + "." + ((ConditionExpression)condition).ConditionVariable, condition,
							new EntityDifferenceDetector());
						EntityNode expressionNode = new EntityNode(expressionSource);
						list.Add(expressionNode);
					}
		}
	}
#endif
}
