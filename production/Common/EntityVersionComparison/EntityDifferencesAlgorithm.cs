using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// Compares the properties of versions of an Entity.
	/// </summary>
	/// <remarks>
	/// <para>The source entities should represent the same object.
	/// However, their EntityName and Key will not be checked.</para>
	/// </remarks>
	public class EntityDifferencesAlgorithm : IEntityDifferencesAlgorithm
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
		public bool IncludeNoChangeInProperties { get; set; }


		/// <summary>
		/// Creates a representation of the differences found on each property
		/// between the same entity in two versions.
		/// </summary>
		/// <param name="originalEntitySource"></param>
		/// <param name="revision"></param>
		/// <returns>A list of 0 or more differences. If IncludeNoChangeInProperties is true,
		/// then it must have at least one returned for each property.</returns>
		public List<IDifferenceResult> Differences(IEntitySource originalEntitySource, 
			IEntitySource revisionEntitySource,
			IEntitySourceMakerFactory factory)
		{
			// Favors the DifferenceDetector property list of the revision.
			if (revisionEntitySource.EntityDifferenceDetector != null)
				return revisionEntitySource.EntityDifferenceDetector.Differences(
					originalEntitySource, // (IEntitySource) (originalEntitySource != null ? originalEntitySource : null), 
					revisionEntitySource, IncludeNoChangeInProperties,
					factory);
			if (originalEntitySource.EntityDifferenceDetector != null)
				return revisionEntitySource.EntityDifferenceDetector.Differences(
					originalEntitySource, 
					revisionEntitySource, // (IEntitySource) (revisionEntitySource != null ? revisionEntitySource: null), 
					IncludeNoChangeInProperties,
					factory);

			return new List<IDifferenceResult>();

		}

	}
}
