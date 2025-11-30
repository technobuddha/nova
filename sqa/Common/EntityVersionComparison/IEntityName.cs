using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// Tags a class with an entity name.
	/// </summary>
	public interface IEntityName
	{
		/// <summary>
		/// The name of the entity type.
		/// </summary>
		string EntityName { get;  }
	}
}
