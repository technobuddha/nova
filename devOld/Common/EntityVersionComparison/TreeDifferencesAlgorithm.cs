using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// Given original and revision lists or tree of entities, it returns
	/// a representation of the differences in entities in the list
	/// or tree.
	/// </summary>
	/// <remarks>
	/// <para>Prepare two EntityList objects, one for the original
	/// and the other for the revision. Use them in the Differences function.</para>
	/// <para>It can compare the tree structure without looking at individual
	/// entity contents by passing null for the EntityDifferencesAlgorithm in the constructor.</para>
	/// </remarks>
    public class TreeDifferencesAlgorithm
    {
		public TreeDifferencesAlgorithm(IEntitySourceMakerFactory entitySourceMakerFactory) : this (
			entitySourceMakerFactory,
			new EntityDifferencesAlgorithm())
		{

		}

		/// <summary>
		/// Supply an alternative EntityDifferencesAlgorithm or null to omit 
		/// that feature.
		/// </summary>
		/// <param name="entitySourceMakerFactory">Provides the tools to create IEntitySource objects.
		/// If null, it uses EntitySourceMakerFactory which uses attributes to determine
		/// the elements of EntitySource.</param>
		/// <param name="entityDifferencesAlgorithm">When assigned, Entity properties
		/// are evaluated for differences. When null, we are only interested in
		/// the structure of the tree based on the entitynames and keys.</param>
		/// <param name="entitySimilarityAlgorithm">When assigned, it detects
		/// similarities in back-to-back deletions followed by additions,
		/// and treats them as if they were the same key, including
		/// comparing their property values.</param>
		public TreeDifferencesAlgorithm(IEntitySourceMakerFactory entitySourceMakerFactory,
			IEntityDifferencesAlgorithm entityDifferencesAlgorithm,
			EntitySimilarityAlgorithm entitySimilarityAlgorithm = null)
		{
			if (entitySourceMakerFactory == null)
				throw new ArgumentNullException(nameof(entitySourceMakerFactory));
			_entitySourceMakerFactory = entitySourceMakerFactory;
			_entityDifferencesAlgorithm = entityDifferencesAlgorithm;
			_entitySimilarityAlgorithm = entitySimilarityAlgorithm;
		}
		/// <summary>
		/// Determines if tree elements that have no positional
		/// change (addition, deletion, move) are returned as a difference.
		/// </summary>
		/// <remarks>
		/// <para>Useful to keep No Change results when displaying the overall
		/// tree of data.</para>
		/// </remarks>
		/// <value>
		/// Defaults to false.
		/// </value>
		public bool IncludeNoChangeInTrees { get; set; }

		/// <summary>
		/// Provides the tools to create IEntitySource objects.
		/// </summary>
		private IEntitySourceMakerFactory _entitySourceMakerFactory;

		/// <summary>
		/// The EntityDifferencesAlgorithm to compare the entities with
		/// identical entityName and Key.
		/// </summary>
		/// <remarks>
		/// <para>Created or passed in, in the constructor. Pass in null
		/// to omit this feature.</para>
		/// </remarks>
		private IEntityDifferencesAlgorithm _entityDifferencesAlgorithm;

		/// <summary>
		/// Used when back-to-back deletion and additions for the same entityname
		/// and different keys is found. If supplied and the rating indicates they are similar
		/// or the same, the back-to-back differences are replaced by a single
		/// difference result. It compares the entity properties from both
		/// deletion and addition as if they have the same key and sets
		/// the difference result to NoChange or Changed based on that comparison.
		/// </summary>
		private EntitySimilarityAlgorithm _entitySimilarityAlgorithm;

		/// <summary>
		/// Creates a representation of differences made to the tree and its entities.
		/// </summary>
		/// <remarks>
		/// <para>There are a number of comparisons between original and revision.
		/// The tree itself contains additions, deletions, and moves. So long as the keys
		/// in both original and revision are identical, these are detected.
		/// The entities within the tree are compared so long as they can be matched up
		/// by identical keys.</para>
		/// <para>The shape of each EntityList should match how the user would see it.
		/// It may be sorted or ordered.
		/// The content of each Entity should contain the list of properties and values
		/// that will be evaluated for differences.</para>
		/// </remarks>
		/// <param name="original">Complete tree of entities that represent the original
		/// version. </param>
		/// <param name="revision">Complete tree of entities that represent the revision
		/// version.</param>
		/// <returns>The output represents the revision data, in the same order, only 
		/// with elements inserted from the original that had been deleted or moved.
		/// It contains only changes or all</returns>
		public List<BaseTreeDifferenceResult> Differences(EntityList original, EntityList revision)
		{
			EntityList originalUnchanged = (EntityList)original.Clone();
			original.PrepareForAlgorithm();
			revision.PrepareForAlgorithm();

			FindMissing(original, revision, NodeAction.Deletion);
			FindMissing(revision, original, NodeAction.Addition);
			int nextMoveID = 0;
			FindMoved(original, revision, ref nextMoveID);
			AssignUnknownsToNoChange(revision);

			MergeDeletedsAndMoveds(original, revision);

			List<BaseTreeDifferenceResult> differences = new List<BaseTreeDifferenceResult>();
			BuildDifferenceResults(originalUnchanged, revision, differences);
			return differences;
		}


		/// <summary>
		/// Creates a representation of differences made to the tree and its entities.
		/// In this case, the two entities reflect a root node on the tree.
		/// </summary>
		/// <remarks>
		/// <para>There are a number of comparisons between original and revision.
		/// The tree itself contains additions, deletions, and moves. So long as the keys
		/// in both original and revision are identical, these are detected.
		/// The entities within the tree are compared so long as they can be matched up
		/// by identical keys.</para>
		/// <para>The shape of each EntityList should match how the user would see it.
		/// It may be sorted or ordered.
		/// The content of each Entity should contain the list of properties and values
		/// that will be evaluated for differences.</para>
		/// </remarks>
		/// <param name="original">Complete tree of entities that represent the original
		/// version. </param>
		/// <param name="revision">Complete tree of entities that represent the revision
		/// version.</param>
		/// <returns>The output represents the revision data, in the same order, only 
		/// with elements inserted from the original that had been deleted or moved.
		/// It contains only changes or all</returns>
		public List<BaseTreeDifferenceResult> Differences(IIdentityEntitySource original, IIdentityEntitySource revision)
		{
			EntityList originalList = new EntityList();
			originalList.Add(new EntityWithChildrenNode(original));
			EntityList revisionList = new EntityList();
			revisionList.Add(new EntityWithChildrenNode(revision));
			return Differences(originalList, revisionList);
		}

		/// <summary>
		/// Looks through the TreeToSearch for any keys not found in the treeToCompare
		/// and marks their Action as addOrDeleteType.
		/// </summary>
		/// <param name="treeToSearch"></param>
		/// <param name="treeToCompare"></param>
		/// <param name="addOrDeleteType"></param>
		protected void FindMissing(EntityList treeToSearch, EntityList treeToCompare, 
			NodeAction addOrDeleteType)
		{
			foreach (var item in treeToSearch)
			{
				if (treeToCompare.FindNode(new FindNodeArgs(item)) == null)
				{
					item.Action = addOrDeleteType;
				}
				EntityWithChildrenNode itemWithChildrenNode = item as EntityWithChildrenNode;
				if (itemWithChildrenNode != null)
					FindMissing(itemWithChildrenNode.Children, treeToCompare, addOrDeleteType);	//!!RECURSION
			}			
		}


		/// <summary>
		/// Looks through the TreeToSearch for any keys that are found in both,
		/// but have different PreviousKey values. Marks their Actions with MoveFrom
		/// and MoveTo.
		/// </summary>
		/// <param name="original"></param>
		/// <param name="revision"></param>
		protected void FindMoved(EntityList original, EntityList revision, ref int nextMoveID)
		{
			int lastMoveIndex = -1;
			int itemIndex = -1;
			foreach (var item in original)
			{
				EntityWithChildrenNode itemWithChildrenNode = item as EntityWithChildrenNode;
				itemIndex++;
				if (item.Action == NodeAction.Unknown)
				{
					BaseEntityNode revisionItem = null;
					bool moved = false;
				// create a block of back-to-back moves
					if ((lastMoveIndex > -1) && (lastMoveIndex < revision.Count - 1))
					{
						if (item.Key == revision[lastMoveIndex + 1].Key)
						{
							moved = true;
							revisionItem = revision[lastMoveIndex + 1];
						}
					}

					if (revisionItem == null)
					{
						revisionItem = revision.FindNode(new FindNodeArgs(item));
						if (item.ParentKey != revisionItem.ParentKey)
							moved = true;
						else if ((item.InitialPreviousNode == null) && (revisionItem.InitialPreviousNode == null))
							moved = false;
						else if (itemIndex == revision.IndexOf(revisionItem))
							moved = false;
						else if ((item.InitialPreviousNode == null) || (revisionItem.InitialPreviousNode == null))
							moved = true;
						else
						{
							moved = !item.InitialPreviousNode.Key.Equals(revisionItem.InitialPreviousNode.Key)
								&& (revisionItem.InitialPreviousNode.Action != NodeAction.Addition);
						}
					}
					if (moved)
					{
						item.Action = NodeAction.MoveFrom;
						item.MovedID = nextMoveID;
						revisionItem.Action = NodeAction.MoveTo;
						revisionItem.MovedID = nextMoveID;
						nextMoveID++;
						lastMoveIndex = revision.IndexOf(revisionItem); // sets to -1 if revisionItem is in a child list
					}
					else
						lastMoveIndex = -1;

				}
				if (itemWithChildrenNode != null)
					FindMoved(itemWithChildrenNode.Children, revision, ref nextMoveID);	//!!RECURSION
			}			

		}
		/// <summary>
		/// Changes the Actions to NoChange on any node in the tree
		/// that is presently Unknown.
		/// </summary>
		/// <param name="revision"></param>
		protected void AssignUnknownsToNoChange(EntityList revision)
		{
			foreach (var item in revision)
			{
				if (item.Action == NodeAction.Unknown)
				{
					item.Action = NodeAction.NoChange;
				}
				EntityWithChildrenNode itemWithChildrenNode = item as EntityWithChildrenNode;
				if (itemWithChildrenNode != null)
					AssignUnknownsToNoChange(itemWithChildrenNode.Children);	//!!RECURSION
			}			

		}

		/// <summary>
		/// Copies nodes in Original marked Deleted and MovedFrom into
		/// the revision, keeping its placement in the tree.
		/// </summary>
		/// <param name="original"></param>
		/// <param name="revision"></param>
		protected void MergeDeletedsAndMoveds(EntityList original, EntityList revision)
		{
			foreach (var item in original)
			{
				if ((item.Action == NodeAction.Deletion) || (item.Action == NodeAction.MoveFrom))
				{
					if (item.ParentKey == null)
					{
						MergeIntoRevision(item, revision);
					}
					else
					{
						string parentEntityName = 
							item.ParentList != null && item.ParentList.Container != null ?
							item.ParentList.Container.EntityName : null;
						EntityWithChildrenNode revisionItem = revision.FindNode(
							new FindNodeArgs(parentEntityName, item.ParentKey)
							{// all except MoveFrom
								 ActionsFilter = new[] { NodeAction.Unknown, NodeAction.NoChange, NodeAction.Addition, NodeAction.Deletion, NodeAction.MoveTo }
							}) as EntityWithChildrenNode;
						if (revisionItem != null)
							MergeIntoRevision(item, revisionItem.Children);
						else
							revision.Insert(0, item);
					}
				}

				EntityWithChildrenNode itemWithChildrenNode = item as EntityWithChildrenNode;
				if (itemWithChildrenNode != null)
					MergeDeletedsAndMoveds(itemWithChildrenNode.Children, revision);	//!!RECURSION
			}			

		}

		/// <summary>
		/// Merges the item into the revision at the correct position
		/// in the destination list. Only cares about the destinationlist nodes
		/// not its children.
		/// </summary>
		/// <param name="item"></param>
		/// <param name="destinationList"></param>
		private void MergeIntoRevision(BaseEntityNode item, EntityList destinationList)
		{
			bool found = false;
			EntityWithChildrenNode itemWithChildrenNode = item as EntityWithChildrenNode;

			foreach (var revisionItem in destinationList)
			{
				if (item.InitialPreviousNode == null)
				{
					if (revisionItem.InitialPreviousNode == null)
					{
						int pos = 0;
						if (item.Action == NodeAction.MoveFrom)
						{
							// if the MoveTo node is only preceded by Additions,
							// then there was really no move. The moveFrom can be ignored. The moveto converted to NoChange
							for (int i = 0; i < destinationList.Count; i++)
							{
								BaseEntityNode searchNode = destinationList[i];
								if (searchNode.Action == NodeAction.Addition)
									continue;
								if (searchNode.Action == NodeAction.MoveTo)
								{
									if (item.MovedID == searchNode.MovedID)
									{
										searchNode.Action = NodeAction.NoChange;
										searchNode.MovedID = null;
										item.Action = NodeAction.NoChange;
										item.MovedID = null;
										return;
									}
									else
										break;
								}
								break;
							}
						}
//						if (itemWithChildrenNode != null)
//							itemWithChildrenNode.Children.Clear();

//						destinationList.Insert(pos, item);
						BaseEntityNode clonedItem = (BaseEntityNode)item.Clone();
						clonedItem.ParentList = destinationList;
	// we don't want the children results. Just the actual item
						if (clonedItem is EntityWithChildrenNode)
							((EntityWithChildrenNode)clonedItem).Children.Clear();
						destinationList.Insert(pos, clonedItem);
						found = true;
						break;
					}
				}
				else if ((revisionItem.InitialPreviousNode == null) || 
					!item.InitialPreviousNode.Key.Equals(revisionItem.InitialPreviousNode.Key))
				{
					int pos = 0;
					// find the item key in the destination and position after
					for (int i = 0; i < destinationList.Count; i++)
					{
						if (destinationList[i].Key == item.InitialPreviousNode.Key)
						{
							pos = i + 1;
							break;
						}
					}

					// see if MoveFrom will position immediately before MoveFrom of the same MoveID
					// If so, there was no movement. Abandon MoveFrom and change MoveTo to NoChange.
					if ((item.Action == NodeAction.MoveFrom) && (pos < destinationList.Count))
					{
						BaseEntityNode nodeAfter = destinationList[pos];
						if ((nodeAfter.Action == NodeAction.MoveTo) &&
							(nodeAfter.MovedID == item.MovedID))
						{
							nodeAfter.Action = NodeAction.NoChange;
							nodeAfter.MovedID = null;
							item.Action = NodeAction.NoChange;
							item.MovedID = null;
							return;
						}
					}

		//			int pos = revisionItem.ParentList.IndexOf(revisionItem);
//					destinationList.Insert(pos, item);
					BaseEntityNode clonedItem = (BaseEntityNode)item.Clone();
					clonedItem.ParentList = destinationList;
// we don't want the children results. Just the actual item
					if (clonedItem is EntityWithChildrenNode)
						((EntityWithChildrenNode)clonedItem).Children.Clear();
					destinationList.Insert(pos, clonedItem);
					found = true;
					break;
				}
			}

			if (!found)
			{
//					destinationList.Add(item);
				BaseEntityNode clonedItem = (BaseEntityNode)item.Clone();
					clonedItem.ParentList = destinationList;
// we don't want the children results. Just the actual item
				if (clonedItem is EntityWithChildrenNode)
					((EntityWithChildrenNode)clonedItem).Children.Clear();
				destinationList.Add(clonedItem);
			}
		}

		/// <summary>
		/// Creates the resulting TreeDifferenceResults from the revision.
		/// </summary>
		/// <remarks>
		/// <para>If the EntityDifferenceAlgorithm is setup, it will apply it
		/// once the tree differences are found.</para>
		/// <para>If the EntitySimilarityAlgorithm is setup, it will be applied
		/// to back-to-back deletion and addition items.</para>
		/// </remarks>
		/// <param name="revision"></param>
		protected void BuildDifferenceResults(EntityList original, EntityList revision, 
			List<BaseTreeDifferenceResult> differences)
		{
			BaseEntityNode lastItem = null;
			BaseTreeDifferenceResult lastDifferenceResult = null;
			foreach (var item in revision)
			{
				// children of MoveFroms in original may be unknown and can be ignored
				if (item.ConvertedToDifferenceResult || (item.Action == NodeAction.Unknown))
					continue;

				EntityWithChildrenNode itemWithChildrenNode = item as EntityWithChildrenNode;
				EntityDifferenceResult entityDifferenceResult = null;
				if (itemWithChildrenNode != null)
					entityDifferenceResult = new EntityWithChildrenDifferenceResult(item.EntitySource.EntityName, item.Key, item.EntitySource.FriendlyName);
				else
					entityDifferenceResult = new EntityDifferenceResult(item.EntitySource.EntityName, item.Key, item.EntitySource.FriendlyName);

				bool compareEntities = _entityDifferencesAlgorithm != null;
				bool compareRevision = false;
				BaseTreeDifferenceResult toAdd = null;
				switch (item.Action)
				{
					case NodeAction.Addition:
					// back-to-back deletion and addition may be replaced by a NoChangeToListDifferenceResult
					// if they are rated the same by the optional EntitySimilarityAlgorithm.
						if ((lastItem != null) &&
							(lastItem.Action == NodeAction.Deletion) &&
							(_entitySimilarityAlgorithm != null) &&
							_entitySimilarityAlgorithm.AllPropertiesRatedTheSame(
								lastItem.EntitySource, item.EntitySource, _entitySourceMakerFactory))
						{
							toAdd = new NoChangeTreeDifferenceResult(entityDifferenceResult, item.ParentKey);
							differences.Remove(lastDifferenceResult);
							entityDifferenceResult.PropertyDifferenceResults.AddRange(
								_entityDifferencesAlgorithm.Differences(lastItem.EntitySource, item.EntitySource, _entitySourceMakerFactory));
						}
						else
						{
							toAdd = new AdditionTreeDifferenceResult(entityDifferenceResult, item.ParentKey);
						}
						lastDifferenceResult = null;
						compareRevision = true;
						break;
					case NodeAction.Deletion:
						toAdd = new DeletionTreeDifferenceResult(entityDifferenceResult, item.ParentKey);
//						compareEntities = false;
						break;
					case NodeAction.MoveFrom:
						toAdd = new MoveFromTreeDifferenceResult(entityDifferenceResult, item.ParentKey, item.MovedID.ToString());
						break;
					case NodeAction.MoveTo:
						toAdd = new MoveToTreeDifferenceResult(entityDifferenceResult, item.ParentKey, item.MovedID.ToString());
						break;
					case NodeAction.NoChange:
						toAdd = new NoChangeTreeDifferenceResult(entityDifferenceResult, item.ParentKey);
						break;
				}
				differences.Add(toAdd);
				item.ConvertedToDifferenceResult = true;

				bool childAddedDifferences = false;
				if (itemWithChildrenNode != null)
				{
					int originalCount = differences.Count;
					BuildDifferenceResults(original, itemWithChildrenNode.Children, 
						((EntityWithChildrenDifferenceResult)entityDifferenceResult).ChildrenDifferenceResults);   //!!RECURSION
					childAddedDifferences = ((EntityWithChildrenDifferenceResult)entityDifferenceResult).ChildrenDifferenceResults.Count > 0;
				}

				if (compareEntities)
				{
					var sourceToCompare = compareRevision ? revision : original;
					BaseEntityNode itemToCompare = sourceToCompare.FindNode(new FindNodeArgs(item));
					if (itemToCompare == null)
						throw new Exception("bug");
					entityDifferenceResult.PropertyDifferenceResults.AddRange(
						_entityDifferencesAlgorithm.Differences(itemToCompare.EntitySource, item.EntitySource, this._entitySourceMakerFactory));
				}

				if (!IncludeNoChangeInTrees && (item.Action == NodeAction.NoChange) &&
					(toAdd.EntityDifferenceResult.PropertyDifferenceResults.Count == 0) && !childAddedDifferences)
					differences.Remove(toAdd);
				else
				{
					lastItem = item;
					lastDifferenceResult = toAdd;
				}

			}			

		}

    }
}
