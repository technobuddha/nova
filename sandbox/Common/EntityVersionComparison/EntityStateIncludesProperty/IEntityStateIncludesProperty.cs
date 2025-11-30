using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty
{
	/// <summary>
	/// For each entity that needs to provide a subset of its properties
	/// to the detectors based on its state.
	/// </summary>
	/// <remarks>
	/// <para>For example, the LoopBlock's LoopType property determines if
	/// LoopCount or LoopTime is included.</para>
	/// </remarks>
	public interface IEntityStateIncludesProperty
	{
		/// <summary>
		/// Determines if the property specified is included based on
		/// the state of the entitySource.Entity.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="propertyName">The property to check.</param>
		/// <returns>When true, include the property.
		/// When false, exclude it.</returns>
		bool IncludeProperty(IEntitySource entitySource, string propertyName);

	}
}
