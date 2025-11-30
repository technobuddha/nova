using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// Passed to FindNode for search options
	/// </summary>
	public class FindNodeArgs : IEntityIdentity
	{
		public FindNodeArgs(IEntityIdentity entityIdentity)
			: this(entityIdentity.EntityName, entityIdentity.Key)
		{

		}

		public FindNodeArgs(string entityName, string key)
		{
			EntityName = entityName;
			Key = key;
		}

		/// <summary>
		/// The name of the entity type.
		/// </summary>
		public string EntityName { get; private set; }

		/// <summary>
		/// The Key from the Entity. It is used to match entries
		/// within the original and revision lists.
		/// Its value must be unique within the list or tree.
		/// </summary>
		public string Key { get; private set; }

		/// <summary>
		/// When true, include searching the children.
		/// </summary>
		public bool IncludeChildren { get; set; } = true;

		/// <summary>
		/// When assigned, the Action must be in this array.
		/// </summary>
		public NodeAction[] ActionsFilter;

		public virtual bool SupportedAction(NodeAction action)
		{
			if (ActionsFilter != null)
			{
				return ActionsFilter.Contains(action);
			}
			return true;
		}

		/// <summary>
		/// Determines if the entityIdentity supplied is the same entity 
		/// as this instance.
		/// </summary>
		/// <param name="entityIdentity"></param>
		/// <returns>When true, they are the same.</returns>
		public virtual bool SameEntity(IEntityIdentity entityIdentity)
		{
			return this.EntityName == entityIdentity.EntityName &&
				this.Key == entityIdentity.Key;
		}
	}
}
