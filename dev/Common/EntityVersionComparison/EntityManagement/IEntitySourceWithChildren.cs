using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Add to IEntitySource or subclasses if they host children objects
	/// that should become part of an entity tree.
	/// </summary>
	public interface IEntitySourceWithChildren
	{
		/// <summary>
		/// Returns EntitySources for child entities.
		/// </summary>
		/// <returns></returns>
		IList<IEntitySource> ChildrenEntitySources { get; }
	}
}
