using System.Collections.Generic;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Describes the differences between two versions of 
	/// a property.
	/// </summary>
	public interface IPropertyDifferenceResult : IDifferenceResult
	{
		/// <summary>
		/// The property name.
		/// </summary>
		string Property { get; }

		/// <summary>
		/// Describes the original value and the changes it takes
		/// to get to the revision.
		/// </summary>
		List<IDifferenceResult> Differences { get; }
	}
}