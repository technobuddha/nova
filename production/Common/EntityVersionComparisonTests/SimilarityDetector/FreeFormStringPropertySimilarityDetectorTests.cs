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
	public class FreeFormStringPropertySimilarityDetectorTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreIdentical()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating("abc", "abc", new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreDifferent()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			int rating = detector.SimilarityRating("abc", "xyz", new MockEntitySourceMakerFactory());
			Assert.IsTrue(rating <= 50 && rating > 0);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreSameCaseInsensitive_CaseInsensitivePropertyTrue()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.CaseInsensitive = true;
			Assert.AreEqual(100, 
				detector.SimilarityRating("DEF", "def", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreSameCaseInsensitive_CaseInsensitivePropertyFalse()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.CaseInsensitive = false;
			int rating = detector.SimilarityRating("DEF", "def", new MockEntitySourceMakerFactory());
			Assert.IsTrue(rating < 100 && rating > 0);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreSameExceptWhitespace_TrimPropertyTrue()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.Trim = true;
			Assert.AreEqual(100, 
				detector.SimilarityRating(" def", "def ", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreSameExceptWhitespace_TrimPropertyFalse()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.Trim = false;
			int rating = detector.SimilarityRating(" def", "def ", new MockEntitySourceMakerFactory());
			Assert.IsTrue(rating < 100 && rating > 0);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreSameExceptWhitespace_TrimPropertyTrue_CaseInsensitivePropertyTrue()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.Trim = true;
			detector.CaseInsensitive = true;
			Assert.AreEqual(100, 
				detector.SimilarityRating(" DEF", "def ", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreSameExceptWhitespace_TrimPropertyFalse_CaseInsensitivePropertyTrue()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.Trim = false;
			detector.CaseInsensitive = true;
			int rating = detector.SimilarityRating(" DEF", "def ", new MockEntitySourceMakerFactory());
			Assert.IsTrue(rating < 100 && rating > 0);
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_SentencesAreIdentical()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating("The quick brown fox", "The quick brown fox", 
				new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_SentencesAreSame_CaseInsensitive()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.CaseInsensitive = true;
			Assert.AreEqual(100, detector.SimilarityRating("The QUICK brown fox", "The quick brown fox", 
				new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_SentencesAreVeryDifferent()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			int rating = detector.SimilarityRating("The quick brown fox", "You jumped over a lazy dog.", 
				new MockEntitySourceMakerFactory());
			Assert.IsTrue(rating < 50 && rating > 0);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_SentencesAreVerySimilar()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			int rating = detector.SimilarityRating("The quick brown fox", "The quick brown duck", 
				new MockEntitySourceMakerFactory());
			Assert.IsTrue(rating >= 50 && rating < 100);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_SentencesAreVerySimilar2()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			int rating = detector.SimilarityRating("Do you understand me?", "Pardon me. Do you understand me?",
				new MockEntitySourceMakerFactory());
			Assert.IsTrue(rating >= 50 && rating < 100);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreNullAndString()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(null, "def", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreStringAndNull()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating("abc", null, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreNull()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(null, null, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreEmptyStringAndString()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating(String.Empty, "def", new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreStringAndEmptyString()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(0, detector.SimilarityRating("abc", String.Empty, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_WordsAreEmptyString()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.AreEqual(100, detector.SimilarityRating(String.Empty, String.Empty, new MockEntitySourceMakerFactory()));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.IsTrue(detector.RatedTheSame(100));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_99()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(99));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(1));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(0));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100_RatingMinimumForSame90()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(100));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_90_RatingMinimumForSame90()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(90));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_89_RatingMinimumForSame90()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(89));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0_RatingMinimumForSame90()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1_RatingMinimumForSame1()
		{
			FreeFormStringSimilarityDetector detector = new FreeFormStringSimilarityDetector();
			detector.RatingMinimumForSame = 1;
			Assert.IsTrue(detector.RatedTheSame(1));
		}

	}
}
