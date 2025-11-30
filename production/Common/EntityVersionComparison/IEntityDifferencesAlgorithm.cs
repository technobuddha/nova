using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// Compares the properties of versions of an Entity.
	/// </summary>
	public interface IEntityDifferencesAlgorithm
	{
		/// <summary>
		/// Determines if property elements that have not changed are included in the results.
		/// </summary>
		/// <remarks>
		/// <para>Useful to keep No Change results when displaying the overall
		/// tree of data.</para>
		/// </remarks>
		/// <value>
		/// Defaults to false.
		/// </value>
		bool IncludeNoChangeInProperties { get; set; }

		/// <summary>
		/// Creates a representation of the differences found
		/// between the same entity in two versions.
		/// </summary>
		/// <param name="original"></param>
		/// <param name="revision"></param>
		/// <param name="factory">To create EntitySources on child entities.</param>
		/// <returns>A list of 0 or more differences. If IncludeNoChangeInProperties is true,
		/// then it must have at least one returned for each property.</returns>
		List<IDifferenceResult> Differences(IEntitySource original, IEntitySource revision, 
			IEntitySourceMakerFactory factory);
	}
}