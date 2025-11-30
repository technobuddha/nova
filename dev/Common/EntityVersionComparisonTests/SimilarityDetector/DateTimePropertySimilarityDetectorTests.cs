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
	public class DateTimePropertySimilarityDetectorTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreIdentical()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTime rev = new DateTime(2000, 1, 1);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(orig, rev, new MockEntitySourceMakerFactory()));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreIdenticalWithTimeOfDay()
		{
			DateTime orig = DateTime.UtcNow;
			DateTime rev = DateTime.UtcNow;
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(orig, rev, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreDifferentDates()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTime rev = new DateTime(2000, 1, 2);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(orig, rev, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNull_Date()
		{
			DateTime rev = new DateTime(2000, 1, 1);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(null, rev, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreDate_Null()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(orig, null, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNull()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(null, null, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_DatesAreSame()
		{
			DateTime orig = new DateTime(2000, 1, 1, 1, 2, 3, 998);
			DateTime rev = new DateTime(2000, 1, 1, 4, 5, 6, 999);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(DateTimeSimilarityDetector.RatingDateMatch, 
				detector.SimilarityRating(orig, rev, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_DatesHoursAreSame()
		{
			DateTime orig = new DateTime(2000, 1, 1, 1, 2, 3, 998);
			DateTime rev = new DateTime(2000, 1, 1, 1, 5, 6, 999);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(DateTimeSimilarityDetector.RatingDateHourMatch, 
				detector.SimilarityRating(orig, rev, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_DatesHoursMinutesAreSame()
		{
			DateTime orig = new DateTime(2000, 1, 1, 1, 2, 3, 998);
			DateTime rev = new DateTime(2000, 1, 1, 1, 2, 6, 999);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(DateTimeSimilarityDetector.RatingDateHourMinuteMatch, 
				detector.SimilarityRating(orig, rev, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_DatesHoursMinutesSecondsAreSame()
		{
			DateTime orig = new DateTime(2000, 1, 1, 1, 2, 3, 998);
			DateTime rev = new DateTime(2000, 1, 1, 1, 2, 3, 999);
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.AreEqual(DateTimeSimilarityDetector.RatingDateHourMinuteSecondMatch, 
				detector.SimilarityRating(orig, rev, new MockEntitySourceMakerFactory()));
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.IsTrue(detector.RatedTheSame(100));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_99()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(99));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(1));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(0));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100_RatingMinimumForSame90()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(100));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_90_RatingMinimumForSame90()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(90));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_89_RatingMinimumForSame90()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(89));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0_RatingMinimumForSame90()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1_RatingMinimumForSame1()
		{
			DateTimeSimilarityDetector detector = new DateTimeSimilarityDetector();
			detector.RatingMinimumForSame = 1;
			Assert.IsTrue(detector.RatedTheSame(1));
		}

	}
}
