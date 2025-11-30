using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.Attributes
{
	/// <summary>
	/// Assign to properties that contain a collection that should
	/// become a child list when building an EntityList.
	/// </summary>
	/// <remarks>
	/// <para>Only use this on classes that have a single child list.
	/// For multiple child lists, use a custom EntitySourceMaker such
	/// as one based on BaseChildAttributeSuppliedEntitySourceMaker.</para>
	/// </remarks>
	[AttributeUsage(AttributeTargets.Property)]
	public class ChildrenForDifferenceTreeAttribute : Attribute
	{
	}
}
