using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Classes based on this are used to compare two values,
	/// from original and revision. It returns a list of 0 or more
	/// DifferenceResults that describe the differences found.
	/// </summary>
	public interface IDifferenceDetector
	{
		/// <summary>
		/// Adds the DifferenceResults found after comparing original and revision values.
		/// </summary>
		/// <remarks>
		/// <para></para>
		/// </remarks>
		/// <param name="originalValue"></param>
		/// <param name="revisionValue"></param>
		/// <param name="includeNoChange">When true, if there are no differences,
		/// always add a DifferenceResult that indicates it.</param>
		/// <param name="factory">Supplies the factory to create EntitySources
		/// for child entities.</param>
		/// <returns>A list of 0 or more DifferenceResults. If includeNoChange is true,
		/// and there were no changes, there should be an item reflecting NoChange.</returns>
		List<IDifferenceResult> Differences(
			object originalValue, object revisionValue, bool includeNoChange,
			IEntitySourceMakerFactory factory);
	}
}
