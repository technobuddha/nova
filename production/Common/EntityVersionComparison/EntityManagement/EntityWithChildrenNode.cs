using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Represents a single entity with Achild entities.
	/// </summary>
	public class EntityWithChildrenNode : EntityNode
	{
		public EntityWithChildrenNode(IIdentityEntitySource entitySource) : base(entitySource)
		{
		}

		/// <summary>
		/// 0 or more child entities associated this entity.
		/// </summary>
		/// <remarks>
		/// <para>The order of this list should be as the user will see it
		/// to determine differences in ordering between versions.</para>
		/// </remarks>
		public EntityList Children
		{
			get
			{
				if (_children == null)
					_children = new EntityList(this);
				return _children;
			}
		}
		private EntityList _children;

		/// <summary>
		/// Creates EntityNodes from children of EntitySource
		/// </summary>
		/// <remarks>
		/// <para>Any EntitySource that does not implement IIdentityEntitySource
		/// will get converted into one with a Guid as the Key value.</para>
		/// </remarks>
		/// <param name="entitySource"></param>
		public void PopulateChildren(IEntitySourceWithChildren entitySource)
		{
			foreach (var child in entitySource.ChildrenEntitySources)
			{
				if (child is IIdentityEntitySource)
				{
					if (child is IEntitySourceWithChildren)
					{
						EntityWithChildrenNode newNode = new EntityWithChildrenNode((IIdentityEntitySource)child);
						newNode.PopulateChildren((IEntitySourceWithChildren)child);
						Children.Add(newNode);
					}
					else
						Children.Add(new EntityNode((IIdentityEntitySource)child));
				}
				else
				{
#if true
					throw new ArgumentException();
#else
					if (child is IEntitySourceWithChildren)
					{
						IdentityEntitySourceWithChildren newEntitySource = new EntityManagement.IdentityEntitySourceWithChildren(
							child.EntityName, Guid.NewGuid().ToString(), child);
						newEntitySource.CopyFrom(child);
						Children.Add(new EntityWithChildrenNode(newEntitySource));
					}
					else
					{
						IdentityEntitySource newEntitySource = new EntityManagement.IdentityEntitySource(
							child.EntityName, Guid.NewGuid().ToString(), child);
						newEntitySource.CopyFrom(child);
						Children.Add(new EntityNode(newEntitySource));

					}
#endif
				}
			}
		}

		/// <summary>
		/// Finds the EntityNode that matches the key.
		/// </summary>
		/// <param name="key"></param>
		/// <returns>The Node of the found info or null if not found.</returns>
		public override BaseEntityNode FindNode(FindNodeArgs args, EntityList parentList, int indexIntoParentList)
		{
			BaseEntityNode result = base.FindNode(args, parentList, indexIntoParentList);
			if (result != null)
			{
				return result;
			}
			if (args.IncludeChildren && _children != null)
				return _children.FindNode(args);
			return null;
		}

		/// <summary>
		/// Adds the fields from the other node, cloning where needed.
		/// </summary>
		/// <remarks>
		/// <para>It does not clone the Entities themselves. It only
		/// clones lists of Nodes.</para>
		/// </remarks>
		/// <param name="other"></param>
		protected override void CopyFrom(BaseEntityNode other)
		{
			base.CopyFrom(other);
			EntityWithChildrenNode otherTyped = other as EntityWithChildrenNode;
			if (other != null)
			{
				this._children = (EntityList) otherTyped.Children.Clone();
			}
		}

		public override string ToString()
		{
			string result = base.ToString() + " children: ";
			result += (_children != null) ? _children.Count.ToString() : "0";
			return result;
		}

	}
}
