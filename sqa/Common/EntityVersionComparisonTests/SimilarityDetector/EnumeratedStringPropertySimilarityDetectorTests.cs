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
	public class EnumeratedStringPropertySimilarityDetectorTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreIdentical()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating("abc", "abc", new MockEntitySourceMakerFactory()));

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreDifferent()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating("abc", "def", new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreSameCaseInsensitive_CaseInsensitivePropertyTrue()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.CaseInsensitive = true;
			Assert.AreEqual(EnumeratedStringSimilarityDetector.CaseInsensitiveMatch, 
				detector.SimilarityRating("DEF", "def", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreSameCaseInsensitive_CaseInsensitivePropertyFalse()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.CaseInsensitive = false;
			Assert.AreEqual(0, detector.SimilarityRating("DEF", "def", new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreSameExceptWhitespace_TrimPropertyTrue()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.Trim = true;
			Assert.AreEqual(100, 
				detector.SimilarityRating(" def", "def ", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreSameExceptWhitespace_TrimPropertyFalse()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.Trim = false;
			Assert.AreEqual(EnumeratedStringSimilarityDetector.WhitespaceMatch, 
				detector.SimilarityRating(" def", "def ", new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreSameExceptWhitespace_TrimPropertyTrue_CaseInsensitivePropertyTrue()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.Trim = true;
			detector.CaseInsensitive = true;
			Assert.AreEqual(EnumeratedStringSimilarityDetector.CaseInsensitiveMatch, 
				detector.SimilarityRating(" DEF", "def ", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreSameExceptWhitespace_TrimPropertyFalse_CaseInsensitivePropertyTrue()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.Trim = false;
			detector.CaseInsensitive = true;
			Assert.AreEqual(EnumeratedStringSimilarityDetector.WhitespaceCaseInsensitiveMatch, 
				detector.SimilarityRating(" DEF", "def ", new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNullAndString()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(null, "def", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreStringAndNull()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating("abc", null, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_ValuesAreNull()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(null, null, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.IsTrue(detector.RatedTheSame(100));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_99()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(99));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(1));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(0));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100_RatingMinimumForSame90()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(100));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_90_RatingMinimumForSame90()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(90));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_89_RatingMinimumForSame90()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(89));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0_RatingMinimumForSame90()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1_RatingMinimumForSame1()
		{
			EnumeratedStringSimilarityDetector detector = new EnumeratedStringSimilarityDetector();
			detector.RatingMinimumForSame = 1;
			Assert.IsTrue(detector.RatedTheSame(1));
		}

	}
}
