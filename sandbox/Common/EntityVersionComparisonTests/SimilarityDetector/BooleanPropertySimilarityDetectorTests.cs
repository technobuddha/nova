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
	public class BooleanPropertySimilarityDetectorTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreTrue()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(true, true, new MockEntitySourceMakerFactory()));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreFalse()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(false, false, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreTrueFalse()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(true, false, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreFalseTrue()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(false, true, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNullFalse()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(null, false, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreTrueNull()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(true, null, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNull()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(null, null, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.IsTrue(detector.RatedTheSame(100));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_99()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(99));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(1));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100_RatingMinimumForSame90()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(100));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_90_RatingMinimumForSame90()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(90));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_89_RatingMinimumForSame90()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(89));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0_RatingMinimumForSame90()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1_RatingMinimumForSame1()
		{
			BooleanSimilarityDetector detector = new BooleanSimilarityDetector();
			detector.RatingMinimumForSame = 1;
			Assert.IsTrue(detector.RatedTheSame(1));
		}

	}
}
