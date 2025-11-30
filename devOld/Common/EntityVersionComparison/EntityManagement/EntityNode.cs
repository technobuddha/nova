using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Represents a single entity without any child entities.
	/// </summary>
	public class EntityNode : BaseEntityNode
	{
		public EntityNode(IIdentityEntitySource entitySource) : base(entitySource)
		{

		}

		/// <summary>
		/// If this node matches the key, it returns a TreePosition.
		/// </summary>
		/// <param name="key"></param>
		/// <returns></returns>
		public override BaseEntityNode FindNode(FindNodeArgs args, EntityList parentList, int indexIntoParentList)
		{
			if (args.SameEntity(this) && args.SupportedAction(this.Action))
				return this;

			return null;
		}
	}
}
