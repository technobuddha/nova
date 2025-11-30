using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{

	/// <summary>
	/// A similarity Detector compares two values to see if they are "the same".
	/// That does not mean identical. They are given a rating between 0 and 100
	/// to nearness to identical where 100 is identical. They are "the same"
	/// when that rating exceeds a limit.
	/// </summary>
	public interface ISimilarityDetector
	{
		/// <summary>
		/// Determines if the rating means they are the same (even if not identical).
		/// </summary>
		/// <param name="rating">A value 1 to 100, where is is closes
		/// to no match and 100 is a perfect match.</param>
		/// <returns>True when they are the same.</returns>
		bool RatedTheSame(int rating);

	}
}
