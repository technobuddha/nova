using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Base class for creating property similarity detectors.
	/// </summary>
	/// <remarks>
	/// <para>By default, its RatedTheSame function only returns true
	/// when the rating is 100.</para>
	/// </remarks>
	abstract public class BaseValueSimilarityDetector : IValueSimilarityDetector
	{

		/// <summary>
		/// Determines the minimum rating for RatedTheSame to return true.
		/// </summary>
		/// <value>
		/// <para>By default, it is 100 (exact match).</para>
		/// </value>
		public int RatingMinimumForSame { get; set; } = EntitySimilarityAlgorithm.ExactMatch;

		/// <summary>
		/// Determines if the rating means they are the same (even if not identical).
		/// </summary>
		/// <remarks>
		/// <para>Ratings greater or equal to the RatingMinimumForSame property
		/// are considered true.</para>
		/// </remarks>
		/// <param name="rating">A value 1 to 100, where is is closes
		/// to no match and 100 is a perfect match.</param>
		/// <returns>True when they are the same.</returns>
		public virtual bool RatedTheSame(int rating)
		{
			return rating >= RatingMinimumForSame;
		}

		/// <summary>
		/// Evaluates two values against each other based on rules supplied
		/// for the data type. It returns a rating of 0 to 100 to determine how
		/// similar they are. 0 means no match. 100 means a perfect match.
		/// </summary>
		/// <remarks>
		/// <para>If entities supplied are not supported, this returns a 0.</para>
		/// </remarks>
		/// <param name="value1"></param>
		/// <param name="value2"></param>
		/// <param name="factory"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Data types that are not recognized always return 0.</returns>
		abstract public int SimilarityRating(object value1, object value2, IEntitySourceMakerFactory factory);

		/// <summary>
		/// Evaluates the value and returns a cleaned up version.
		/// </summary>
		/// <remarks>
		/// <para>When null, it returns </para>
		/// </remarks>
		/// <param name="value"></param>
		/// <returns>
		/// <para>Null - Return null or a value that represents null.</para>
		/// <para>Expected type - Return it. If needed, clean its value up
		/// like trimming spaces.</para>
		/// <para>Compatible type - Convert then return it. If needed, clean up its value.</para>
		/// <para>Anything else - through ArgumentException.</para>
		/// </returns>
		public abstract object PrepareValue(object value);

	}
}
