using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class EntitySimilarityDetectorTests
	{
#if true
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_NoProperties()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(0, rating);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_OneEnumeratedPropertyIdentical()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(100, rating);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_FourPropertiesIdentical()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			original.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			revision.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(100, rating);
		}

		/// <summary>
		/// Property 2 of 4 is different and has its own rating of 0.
		/// That is below the MinimumRatingForNoMatch, so the result is 0.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_FourPropertiesOneNoMatch()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			original.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			revision.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(EntitySimilarityAlgorithm.NoMatch, rating);
		}

		/// <summary>
		/// All properties are different and fall below the RatingMinimumForNoMatch.
		/// Result is 0.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_FourPropertiesDifferent()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			original.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "def", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			revision.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", true, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(0, rating);
		}

		/// <summary>
		/// One of 4 properties is different and has a rating of 80,
		/// which is above the RatingMinimumForNoMatch. So an average
		/// function is used against all properties that are not 100.
		/// That average is 80.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_FourPropertiesOneDifferentRating80()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					CaseInsensitive = true
				});
			original.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "ABC", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					CaseInsensitive = true
				});
			revision.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(EnumeratedStringSimilarityDetector.CaseInsensitiveMatch, rating);
		}

		/// <summary>
		/// One of 4 properties is different and has a rating of 20,
		/// which is below the RatingMinimumForNoMatch. So return 0.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_FourPropertiesOneDifferentRating20()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			original.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "   abc   ", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			revision.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(EntitySimilarityAlgorithm.NoMatch, rating);
		}

		/// <summary>
		/// One of 4 properties is different and has a rating of 20,
		/// which is above the RatingMinimumForNoMatch, which has been
		/// set to 10. So return the average of ratings below 100
		/// which is 20.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_FourPropertiesOneDifferentRating20_RatingMinimumForNoMatch10()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			original.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "   abc   ", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			revision.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			detector.RatingMinimumForNoMatch = 10;
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(EnumeratedStringSimilarityDetector.WhitespaceMatch, rating);
		}

		/// <summary>
		/// All four properties are different and have ratings above 0
		/// and below 100, plus they are all above RatingMinimumForNoMatch.
		/// Result is the average of all: 20 + 80 + 20 + 20 / 4 = 35
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_FourPropertiesAllDifferent_RatingMinimumForNoMatch10()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			original.AddProperty("PropertyName2", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					CaseInsensitive = true
				});
			original.AddProperty("PropertyName3", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			original.AddProperty("PropertyName4", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "   abc   ", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			revision.AddProperty("PropertyName2", "ABC", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					CaseInsensitive = true
				});
			revision.AddProperty("PropertyName3", "   abc   ", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			revision.AddProperty("PropertyName4", "   abc   ", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector()
				{
					Trim = false
				});
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			detector.RatingMinimumForNoMatch = 10;
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(
				(EnumeratedStringSimilarityDetector.WhitespaceMatch +
				EnumeratedStringSimilarityDetector.CaseInsensitiveMatch +
				EnumeratedStringSimilarityDetector.WhitespaceMatch +
				EnumeratedStringSimilarityDetector.WhitespaceMatch) / 4, 
				rating);
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_BothNull()
		{
			EntitySource original = new EntitySource("EntityName", null);
			EntitySource revision = new EntitySource("EntityName", null);
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(0, rating);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_OrigNull()
		{
			EntitySource original = new EntitySource("EntityName", null);
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(0, rating);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_RevNull()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySource revision = new EntitySource("EntityName", null);
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(0, rating);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_OrigEntityNameMismatch()
		{
			EntitySource original = new EntitySource("DifferentEntityName", new KeyedEntity("key"));
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(0, rating);
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SimilarityRating_RevEntityNameMismatch()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySource revision = new EntitySource("DifferentEntityName", new KeyedEntity("key"));
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			int rating = detector.SimilarityRating(original, revision, new MockEntitySourceMakerFactory());
			Assert.AreEqual(0, rating);
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AllPropertiesRatedTheSame_NoProperties()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsFalse(detector.AllPropertiesRatedTheSame(original, revision, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AllPropertiesRatedTheSame_OneEnumeratedPropertyIdentical()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsTrue(detector.AllPropertiesRatedTheSame(original, revision, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AllPropertiesRatedTheSame_OneEnumeratedPropertyDifferent()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "def", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsFalse(detector.AllPropertiesRatedTheSame(original, revision, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AllPropertiesRatedTheSame_FourPropertiesIdentical()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			original.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			revision.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsTrue(detector.AllPropertiesRatedTheSame(original, revision, new MockEntitySourceMakerFactory()));
		}

		/// <summary>
		/// Property 2 is different. Because 3 of 4 have a 100 rating,
		/// the rating must be at least 75.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AllPropertiesRatedTheSame_ThreeOfFourPropertiesIdentical()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			original.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			revision.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsFalse(detector.AllPropertiesRatedTheSame(original, revision, new MockEntitySourceMakerFactory()));
		}

		/// <summary>
		/// Property 2 is different. Because 3 of 4 have a 100 rating,
		/// the rating must be at least 75.
		/// </summary>
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void AllPropertiesRatedTheSame_FourPropertiesDifferent()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"));
			original.AddProperty("PropertyName1", "abc", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			original.AddProperty("PropertyName2", 0, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			original.AddProperty("PropertyName3", false, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			original.AddProperty("PropertyName4", "A quick brown fox", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"));
			revision.AddProperty("PropertyName1", "def", new EnumeratedStringDifferenceDetector(),
				new EnumeratedStringSimilarityDetector());
			revision.AddProperty("PropertyName2", 10, new IntegerDifferenceDetector(),
				new IntegerSimilarityDetector());
			revision.AddProperty("PropertyName3", true, new BooleanDifferenceDetector(),
				new BooleanSimilarityDetector());
			revision.AddProperty("PropertyName4", "", 
				new FreeFormStringDifferenceDetector(),
				new FreeFormStringSimilarityDetector());
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsFalse(detector.AllPropertiesRatedTheSame(original, revision, new MockEntitySourceMakerFactory()));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsTrue(detector.RatedTheSame(100));

		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_99()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(99));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(1));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			Assert.IsFalse(detector.RatedTheSame(0));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_100_RatingMinimumForSame90()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(100));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_90_RatingMinimumForSame90()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsTrue(detector.RatedTheSame(90));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_89_RatingMinimumForSame90()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(89));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_0_RatingMinimumForSame90()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			detector.RatingMinimumForSame = 90;
			Assert.IsFalse(detector.RatedTheSame(0));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RatedTheSame_1_RatingMinimumForSame1()
		{
			EntitySimilarityDetector detector = new EntitySimilarityDetector();
			detector.RatingMinimumForSame = 1;
			Assert.IsTrue(detector.RatedTheSame(1));
		}
#endif
	}
}
