using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Represents a single entity as it is needed for version differences.
	/// </summary>
	/// <remarks>
	/// <para>Entities must support keys.</para>
	/// </remarks>
	abstract public class BaseEntityNode: ICloneable, IEntityIdentity
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="key">The Key from the Entity.If you are using several entity types in the tree,
		/// ensure that each entity type provides a unique value here
		/// by including the entity name along with its key:
		/// [name].[key].</param>
		/// <param name="entitySource">Represents the data of the entity.</param>
		public BaseEntityNode(IIdentityEntitySource entitySource)
		{
			if (entitySource == null)
				throw new ArgumentNullException(nameof(entitySource));
			EntitySource = entitySource;
			Action = NodeAction.Unknown;
		}

		/// <summary>
		/// Exposes the EntityName of the Entity.
		/// </summary>
		public string EntityName { get { return EntitySource.EntityName; } }

		/// <summary>
		/// Exposes the Key of the Entity.
		/// </summary>
		public string Key { get { return EntitySource.Key; } }

		/// <summary>
		/// The Entity whose differences will be found
		/// by the EntityCompareAlgorithm.
		/// </summary>
		public IIdentityEntitySource EntitySource { get; private set; }

		/// <summary>
		/// Identifies which BaseTreeDifferenceResult it will become.
		/// </summary>
		public NodeAction Action { get; set; }

		/// <summary>
		/// The parent EntityNode.
		/// </summary>
		public BaseEntityNode Parent { get { return ParentList != null ? ParentList.Container : null; } }

		/// <summary>
		/// The EntityList of the parent containing this entity.
		/// </summary>
		/// <remarks>
		/// <para>This is resolved by the TreeDifferencesAlgorithm.</para>
		/// </remarks>
		public EntityList ParentList { get; set; }

		/// <summary>
		/// The Key of the parent EntityNode that holds this in its list
		/// of children. If this is in the root list, it is null.
		/// </summary>
		/// <remarks>
		/// <para>This is resolved by the TreeDifferencesAlgorithm.</para>
		/// </remarks>
		public string ParentKey { get; private set; }

		/// <summary>
		/// The previous node in the same list, before the list gets reorganized.
		/// </summary>
		/// <remarks>
		/// <para>This is resolved by the TreeDifferencesAlgorithm.</para>
		/// </remarks>
		public BaseEntityNode InitialPreviousNode { get; private set; }

		/// <summary>
		/// If this gets marked as Action=MoveFrom or MovedTo, a unique ID
		/// is generated and shared by both Nodes of the move in this property.
		/// </summary>
		public int? MovedID { get; set; }

		/// <summary>
		/// There are cases where an EntityNode can appear in two move froms.
		/// Only one needs to output a difference. This is set to true
		/// by the algorithm once it has been converted into a DifferenceResult.
		/// </summary>
		public bool ConvertedToDifferenceResult { get; set; }

		/// <summary>
		/// Used by the TreeDifferencesAlgorithm to establish fields it needs.
		/// </summary>
		/// <param name="parentList"></param>
		/// <param name="parentKey"></param>
		/// <param name="previousNode"></param>
		public void PrepareForAlgorithm(EntityList parentList, string parentKey, BaseEntityNode previousNode)
		{
			ParentList = parentList;
			ParentKey = parentKey;
			InitialPreviousNode = previousNode;
		}

		/// <summary>
		/// Finds the node that matches the key.
		/// </summary>
		/// <param name="args"></param>
		/// <returns>Returns the node that matches the key or null if there is no match.</returns>
		public abstract BaseEntityNode FindNode(FindNodeArgs args, EntityList parentList, int indexIntoParentList);

		/// <summary>
		/// Creates a clone of the node and any children.
		/// </summary>
		public object Clone()
		{
			BaseEntityNode newItem = (BaseEntityNode)Activator.CreateInstance(this.GetType(), this.EntitySource);
			newItem.CopyFrom(this);
			return newItem;
		}

		/// <summary>
		/// Adds the fields from the other node, cloning where needed.
		/// </summary>
		/// <remarks>
		/// <para>It does not clone the Entities themselves. It only
		/// clones lists of Nodes.</para>
		/// </remarks>
		/// <param name="other"></param>
		protected virtual void CopyFrom(BaseEntityNode other)
		{
			this.Action = other.Action;
			this.InitialPreviousNode = other.InitialPreviousNode;
			this.ParentKey = other.ParentKey;
			this.EntitySource = (IIdentityEntitySource)other.EntitySource.Clone();
			this.MovedID = other.MovedID;
		}

		public override string ToString()
		{
			return $"{EntityName}:{Key}:{Action}";
		}
	}
}
