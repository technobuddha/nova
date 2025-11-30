using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Uniquely identifies an entity.
	/// </summary>
	public interface IEntityIdentity : IEntityName
	{

		/// <summary>
		/// The Key from the Entity. It is used to match entries
		/// within the original and revision lists.
		/// Its value must be unique within the list or tree.
		/// </summary>
		string Key { get;  }
	}
}
