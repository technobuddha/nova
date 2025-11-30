using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class EnumerableOfTPropertySimilarityDetectorTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ExactMatch_ListsOf1()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1 };
			List<int> revision = new List<int>() { 1 };

			Assert.AreEqual(100, detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ExactMatch_ListsOf5()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 1,2,3,4,5 };

			Assert.AreEqual(100, detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListsOf5()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 10,20,30,40,50 };

			Assert.AreEqual(0, detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListsOf5FirstDifferent()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 10,2,3,4,5 };
			Assert.AreEqual(0, 
				detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListsOf5SecondDifferent()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 1,20,3,4,5 };

			Assert.AreEqual(0, detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListsOf5SLastDifferent()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 1,2,3,4,50 };

			Assert.AreEqual(0, detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListsOf5and4_DifferentNumbers()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 10,20,30,40 };

			Assert.AreEqual(0, detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListsOf4and5_DifferentNumbers()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 10,20,30,40 };
			List<int> revision = new List<int>() { 1,2,3,4,5 };

			Assert.AreEqual(0, detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_Subset_ListsOf4and5_IdenticalNumbersFromStart()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4 };
			List<int> revision = new List<int>() { 1,2,3,4,5 };

			Assert.AreEqual(EnumerableOfTSimilarityDetector<int>.ValueSubsetRating, 
				detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_Subset_ListsOf4and5_IdenticalNumbersFromSecond()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 2,3,4,5 };
			List<int> revision = new List<int>() { 1,2,3,4,5 };

			Assert.AreEqual(EnumerableOfTSimilarityDetector<int>.ValueSubsetRating, 
				detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_Subset_ListsOf5and4_IdenticalNumbersFromStart()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 1,2,3,4 };

			Assert.AreEqual(EnumerableOfTSimilarityDetector<int>.ValueSubsetRating, 
				detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_Subset_ListsOf5and4_IdenticalNumbersFromSecond()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1,2,3,4,5 };
			List<int> revision = new List<int>() { 2,3,4,5 };

			Assert.AreEqual(EnumerableOfTSimilarityDetector<int>.ValueSubsetRating, 
				detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListsOf5_Intersection()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 2,3,4,5,6 };
			List<int> revision = new List<int>() { 1,2,3,4,5 };

			Assert.AreEqual(0,
				detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory()));

		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_NullAndListOf1()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> revision = new List<int>() { 1 };
			Assert.AreEqual(0, detector.SimilarityRating(null, revision, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoMatch_ListOf1AndNull()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			List<int> original = new List<int>() { 1 };
			Assert.AreEqual(0, detector.SimilarityRating(original, null, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ExactMatch_ValuesAreNull()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			Assert.AreEqual(100, detector.SimilarityRating(null, null, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			Assert.IsTrue(detector.RatedTheSame(100));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_99()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			Assert.IsFalse(detector.RatedTheSame(99));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			Assert.IsFalse(detector.RatedTheSame(1));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100_RatingMinimumForSame90()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(100));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_90_RatingMinimumForSame90()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(90));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_89_RatingMinimumForSame90()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(89));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0_RatingMinimumForSame90()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1_RatingMinimumForSame1()
		{
			EnumerableOfTSimilarityDetector<int> detector = new EnumerableOfTSimilarityDetector<int>();
			detector.RatingMinimumForSame = 1;
			Assert.IsTrue(detector.RatedTheSame(1));
		}

	}
}
