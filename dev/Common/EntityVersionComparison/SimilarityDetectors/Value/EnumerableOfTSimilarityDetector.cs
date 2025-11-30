using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	//!!PENDING: Unit tests

	/// <summary>
	/// Compares System.Collections.Generics.IEnumerable of T. 
	/// For a 100 rating, there must be identical counts and identical
	/// values in the same order.
	/// For a 50 rating, one list's values must be an identical subset of the other
	/// and the count must only differ by DifferenceCountTolerance.
	/// </summary>
	public class EnumerableOfTSimilarityDetector<T> : BaseTypedValueSimilarityDetector<IEnumerable<T>>
	{
		/// <summary>
		/// When one list is a subset of the other, with counts as close
		/// as the DifferenceCountTolerance.
		/// </summary>
		public const int ValueSubsetRating = 50;

		/// <summary>
		/// To achieve a ValueSubsetRating, the lists must be within
		/// this count and one must be a subset of the other in values.
		/// </summary>
		public int DifferenceCountTolerance { get; set; } = 1;
 		public override int SimilarityRatingWithCorrectTypes(
			IEnumerable<T> list1, IEnumerable<T> list2)
		{
			List<T> capturedValues1 = new List<T>(list1);
			List<T> capturedValues2 = new List<T>(list2);
			if (capturedValues1.Count == capturedValues2.Count)
				return CountAreTheSameRating(capturedValues1, capturedValues2);
			if (Math.Abs(capturedValues1.Count - capturedValues2.Count) > DifferenceCountTolerance)
				return EntitySimilarityAlgorithm.NoMatch;
			return CountsWithinToleranceRating(capturedValues1, capturedValues2);
		}

		/// <summary>
		/// The values of both lists must be identical for 100 rating.
		/// If some values are "the same" and the rest are identical,
		/// the average rating from those that are the same is returned.
		/// If any value is not "the same", the rating is 0.
		/// </summary>
		/// <param name="capturedValues1"></param>
		/// <param name="capturedValues2"></param>
		/// <returns></returns>
		protected virtual int CountAreTheSameRating(List<T> capturedValues1,
			List<T> capturedValues2)
		{
			int samenessRatingTotal = 0;
			int samenessRatingCount = 0;

			IEnumerator<T> enumerator1 = capturedValues1.GetEnumerator();
			IEnumerator<T> enumerator2 = capturedValues2.GetEnumerator();
			while (enumerator1.MoveNext() && enumerator2.MoveNext())
			{
				int rating = CompareValuesRating(enumerator1.Current, enumerator2.Current);
				if (rating == EntitySimilarityAlgorithm.NoMatch)
					return rating;
				if (rating < EntitySimilarityAlgorithm.ExactMatch)
				{
					samenessRatingTotal += rating;
					samenessRatingCount++;
				}
			}
			if (samenessRatingCount > 0)
				return samenessRatingTotal / samenessRatingCount;
			return EntitySimilarityAlgorithm.ExactMatch;
		}

		/// <summary>
		/// Looks through the values of each list to see if one is a subset of the other.
		/// Supports values that are "the same" as well as identical.
		/// If there is no subset, it returns 0. If the subset exists
		/// with identical values, it returns 100. If the subset exists
		/// with some "the same", then the average of "the same" is the rating returned.
		/// </summary>
		/// <param name="capturedValues1"></param>
		/// <param name="capturedValues2"></param>
		/// <returns></returns>
		protected virtual int CountsWithinToleranceRating(List<T> capturedValues1, List<T> capturedValues2)
		{
			List<T> larger = null;
			List<T> smaller = null;
			if (capturedValues1.Count > capturedValues2.Count)
			{
				larger = capturedValues1;
				smaller = capturedValues2;
			}
			else
			{
				larger = capturedValues2;
				smaller = capturedValues1;
			}
			for (int largerIndex = 0; largerIndex < (larger.Count - smaller.Count) + 1; largerIndex++)
			{
				int samenessRatingTotal = 0;
				int samenessRatingCount = 0;
				bool advance = false;
				int innerLargerIndex = largerIndex;
				for (int smallerIndex = 0; smallerIndex < smaller.Count; smallerIndex++)
				{
					int rating = CompareValuesRating(larger[innerLargerIndex], smaller[smallerIndex]);
					if (rating == EntitySimilarityAlgorithm.NoMatch)
					{
						advance = true;
						break;   // advance the outer loop
					}
					if (rating < EntitySimilarityAlgorithm.ExactMatch)
					{
						samenessRatingTotal += rating;
						samenessRatingCount++;
					}
					innerLargerIndex++;

				}
				if (!advance)// found it!
				{
					if (samenessRatingCount > 0)
						return samenessRatingTotal / samenessRatingCount;
					return ValueSubsetRating;
				}
			}
			return EntitySimilarityAlgorithm.NoMatch;
		}



		/// <summary>
		/// The rating for two values is determined.
		/// </summary>
		/// <param name="value1">May be null.</param>
		/// <param name="value2">May be null.</param>
		/// <returns></returns>
		protected virtual int CompareValuesRating(T value1, T value2)
		{
			if ((value1 == null) || (value2 == null))
				if ((value1 == null) && (value2 == null))
					return EntitySimilarityAlgorithm.ExactMatch;
				else
					return EntitySimilarityAlgorithm.NoMatch;

			if (ValuesAreIdentical(value1, value2))
				return EntitySimilarityAlgorithm.ExactMatch;
			return ValuesAreNotIdenticalRating(value1, value2);
		}

		/// <summary>
		/// Determines if the two values should have a rating of 100.
		/// </summary>
		/// <param name="value1"></param>
		/// <param name="value2"></param>
		/// <returns>When true, they should have a value of 100.
		/// When false, they will still be processed by ValuesAreNotIdenticalRating.
		/// This class uses the Object.Equals function to compare values.</returns>
		protected virtual bool ValuesAreIdentical(T value1, T value2)
		{
			return value1.Equals(value2);
		}

		/// <summary>
		/// After checking for identical values, this function is available
		/// for subclasses to check for sameness, such as strings
		/// being case insensitive matches and trimmed whitespace matches.
		/// It returns the rating.
		/// </summary>
		/// <param name="value1"></param>
		/// <param name="value2"></param>
		/// <returns>The rating for sameness.</returns>
		protected virtual int ValuesAreNotIdenticalRating(T value1, T value2)
		{
			return EntitySimilarityAlgorithm.NoMatch;
		}


		protected override IEnumerable<T> CleanupValue(object value)
		{
			if (value is IEnumerable<T>)
				return (IEnumerable<T>)value;
			throw new ArgumentException("Value must be IEnumerable<" + typeof(T).Name + ">.");
		}

		protected override IEnumerable<T> DefaultValue()
		{
			return null;
		}
	}


}
