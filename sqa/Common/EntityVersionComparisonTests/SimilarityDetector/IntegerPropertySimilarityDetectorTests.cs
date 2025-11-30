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
	public class IntegerPropertySimilarityDetectorTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAre1()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(1, 1, new MockEntitySourceMakerFactory()));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAre2()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(2, 2, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAre1_2()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(1, 2, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAre2_1()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(2, 1, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNull_2()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(null, 2, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAre1_Null()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(1, null, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNull()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(null, null, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.IsTrue(detector.RatedTheSame(100));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_99()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(99));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(1));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(0));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100_RatingMinimumForSame90()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(100));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_90_RatingMinimumForSame90()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(90));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_89_RatingMinimumForSame90()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(89));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0_RatingMinimumForSame90()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1_RatingMinimumForSame1()
		{
			IntegerSimilarityDetector detector = new IntegerSimilarityDetector();
			detector.RatingMinimumForSame = 1;
			Assert.IsTrue(detector.RatedTheSame(1));
		}

	}
}
