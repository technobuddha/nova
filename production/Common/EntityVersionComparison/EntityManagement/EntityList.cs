using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Represents a list of entities.
	/// </summary>
	/// <remarks>
	/// <para>When creating, the goal is to create this to match the list
	/// that the user sees, not the order in the database.</para>
	/// <para>You will create two of these lists. The first represents the 
	/// original version. The second represents the revision.
	/// The EntityListAlgorithm uses these two to build its Difference Results
	/// that shows where entities have been added, deleted, moved or have remained
	/// the same (in terms of the list organization, not in terms of the 
	/// properties inside the entity).</para>
	/// <para>EntityLists can hold nodes that describe a tree structure.
	/// If your Entity has child entities, add a EntityWithChildrenNode.
	/// If not, add an EntityNode.</para>
	/// </remarks>
	public class EntityList : List<BaseEntityNode>, ICloneable
	{
		/// <summary>
		/// For a list that is a child of a BaseEntityNode
		/// </summary>
		/// <param name="container"></param>
		public EntityList(BaseEntityNode container)
		{
			Container = container;
		}

		/// <summary>
		/// For a root list
		/// </summary>
		public EntityList()
		{

		}
		
		/// <summary>
		/// The EntityNode that contains this EntityList.
		/// </summary>
		/// <remarks>
		/// <para>Is null when not in a container, such as it is the root list.</para>
		/// </remarks>
		public BaseEntityNode Container { get; private set; }

		/// <summary>
		/// Goes through all EntityNodes, including nested ones,
		/// and sets their ParentKey and InitialPreviousNode properties.
		/// </summary>
		/// <param name="parentKey"></param>
		public void PrepareForAlgorithm()
		{
			PrepareForAlgorithm(null);
		}

		/// <summary>
		/// Goes through all EntityNodes, including nested ones,
		/// and sets their ParentKey and InitialPreviousNode properties.
		/// </summary>
		/// <param name="parentKey"></param>
		protected void PrepareForAlgorithm(BaseEntityNode container)
		{
			BaseEntityNode previousNode = null;
			foreach (var item in this)
			{
				string parentKey = container != null ? container.Key : null;
				item.PrepareForAlgorithm(this, parentKey, previousNode);
				previousNode = item;

				EntityWithChildrenNode tree1WithChildrenNode = item as EntityWithChildrenNode;
				if (tree1WithChildrenNode != null)
					tree1WithChildrenNode.Children.PrepareForAlgorithm(tree1WithChildrenNode);	//!!RECURSION
			}
		}

		/// <summary>
		/// Locates the node with the key amongst this list and its children.
		/// </summary>
		/// <param name="key"></param>
		/// <returns>The Node found or null if not found.</returns>
		public virtual BaseEntityNode FindNode(FindNodeArgs args)
		{
			for (int i = 0; i < this.Count; i++)
			{
				BaseEntityNode child = this[i];
				BaseEntityNode result = child.FindNode(args, this, i);
				if (result != null)
				{
					return result;
				}
			}
			return null;

		}
#if false
		/// <summary>
		/// Locates the key amongst this list and its children.
		/// </summary>
		/// <param name="key"></param>
		/// <returns>The position found or null if not found.</returns>
		public virtual TreePosition FindNode(object key)
		{
			for (int i = 0; i < this.Count; i++)
			{
				BaseEntityNode child = this[i];
				TreePosition result = child.FindNode(key, this, i);
				if (result != null)
				{
					result.List = this;
					result.Index = i;
					return result;
				}
			}
			return null;

		}

		/// <summary>
		/// Recursive.
		/// Looks for keys in this tree that are not in the other
		/// and populates missingPositions with those in this tree.
		/// </summary>
		/// <param name="otherTree"></param>
		/// <param name="missingPositions">TreePositions of each key that was missing in the revision.</param>
		public void FindMissingPositions(EntityList otherTree,
			List<TreePosition> missingPositions)
		{
			for (int i = 0; i < this.Count; i++)
			{
				BaseEntityNode tree1Node = this[i];
				if (otherTree.FindNode(tree1Node.Key) == null)
				{
					missingPositions.Add(new TreePosition()
					{
						List = this,
						Index = i
					});
				}
				EntityWithChildrenNode tree1WithChildrenNode = tree1Node as EntityWithChildrenNode;
				if (tree1WithChildrenNode != null)
					tree1WithChildrenNode.Children.FindMissingPositions(otherTree, missingPositions);	//!!RECURSION
			}
		}

		/// <summary>
		/// Deletes all nodes that are found in missingPositions.
		/// </summary>
		/// <param name="missingPositions"></param>
		public void RemoveMissingPositions(List<TreePosition> missingPositions)
		{
			foreach (TreePosition missingPosition in missingPositions)
				missingPosition.List.Remove(missingPosition.Node);
		}
#endif
		public virtual object Clone()
		{
			EntityList newList = (EntityList)Activator.CreateInstance(this.GetType());
			foreach (var item in this)
				newList.Add((BaseEntityNode)item.Clone());
			return newList;
		}
	}
}
