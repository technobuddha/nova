using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Add to any entity that has a unique key and will be used
	/// by the Difference Algorithm. The key is returned and used
	/// by the Difference algorithm to recognize the same
	/// entity in two versions of the stored data.
	/// </summary>
	public interface IKeyRetriever
	{
		/// <summary>
		/// Return the key to the entity.
		/// </summary>
		/// <returns></returns>
		object RetrieveKey();
	}
}
