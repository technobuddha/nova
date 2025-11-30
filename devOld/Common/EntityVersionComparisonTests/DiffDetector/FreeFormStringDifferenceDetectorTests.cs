using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class FreeFormStringDifferenceDetectorTests
	{
		string defaultValue = String.Empty;

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_NoneReturned()
		{
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_IncludeNoChange_ReturnDifferenceTypeNull()
		{
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Null, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
			Assert.AreEqual(0, diffResult.Parts.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_ReturnDifferenceTypeRemoved()
		{
			string orig = "orig";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(orig, diffResult.Parts[0].Text);
			Assert.AreEqual("del", diffResult.Parts[0].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_IncludeNoChange_ReturnDifferenceTypeRemoved()
		{
			string orig = "orig";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(orig, diffResult.Parts[0].Text);
			Assert.AreEqual("del", diffResult.Parts[0].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_ReturnDifferenceTypeAdded()
		{
			string rev = "rev";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(rev, diffResult.Parts[0].Text);
			Assert.AreEqual("add", diffResult.Parts[0].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_IncludeNoChange_ReturnDifferenceTypeAdded()
		{
			string rev = "rev";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(rev, diffResult.Parts[0].Text);
			Assert.AreEqual("add", diffResult.Parts[0].Action);
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigEmptyString_ReturnDifferenceTypeRemoved()
		{
			string orig = "orig";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, String.Empty, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(orig, diffResult.Parts[0].Text);
			Assert.AreEqual("del", diffResult.Parts[0].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigEmptyString_IncludeNoChange_ReturnDifferenceTypeRemoved()
		{
			string orig = "orig";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, String.Empty, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(orig, diffResult.Parts[0].Text);
			Assert.AreEqual("del", diffResult.Parts[0].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevEmptyString_ReturnDifferenceTypeAdded()
		{
			string rev = "rev";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				String.Empty, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(rev, diffResult.Parts[0].Text);
			Assert.AreEqual("add", diffResult.Parts[0].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevEmptyString_IncludeNoChange_ReturnDifferenceTypeAdded()
		{
			string rev = "rev";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				String.Empty, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(1, diffResult.Parts.Count);
			Assert.AreEqual(rev, diffResult.Parts[0].Text);
			Assert.AreEqual("add", diffResult.Parts[0].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void IdenticalOneWord_NoneReturned()
		{
			string orig = "same";
			string rev = "same";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void IdenticalOneWord_IncludeNoChange_ReturnDifferenceTypeUnchanged()
		{
			string orig = "same";
			string rev = "same";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Unchanged, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(0, diffResult.Parts.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentOneWordUniqueLetters_ReturnDifferenceTypeChanged()
		{
			string orig = "abcdef";
			string rev = "zyxwv";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(2, diffResult.Parts.Count);
			Assert.AreEqual(orig, diffResult.Parts[0].Text);
			Assert.AreEqual("del", diffResult.Parts[0].Action);
			Assert.AreEqual(rev, diffResult.Parts[1].Text);
			Assert.AreEqual("add", diffResult.Parts[1].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentOneWordUniqueLetters_IncludeNoChange_ReturnDifferenceTypeChanged()
		{
			string orig = "abcdef";
			string rev = "zyxwv";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(2, diffResult.Parts.Count);
			Assert.AreEqual(orig, diffResult.Parts[0].Text);
			Assert.AreEqual("del", diffResult.Parts[0].Action);
			Assert.AreEqual(rev, diffResult.Parts[1].Text);
			Assert.AreEqual("add", diffResult.Parts[1].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentPhraseOneWordAtEndDiff_ReturnDifferenceTypeChanged()
		{
			string orig = "abc def";
			string rev = "abc zyx";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(3, diffResult.Parts.Count);
			Assert.AreEqual("abc ", diffResult.Parts[0].Text);
			Assert.AreEqual("nc", diffResult.Parts[0].Action);
			Assert.AreEqual("def", diffResult.Parts[1].Text);
			Assert.AreEqual("del", diffResult.Parts[1].Action);
			Assert.AreEqual("zyx", diffResult.Parts[2].Text);
			Assert.AreEqual("add", diffResult.Parts[2].Action);
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentPhraseOneWordAtStartDiff_ReturnDifferenceTypeChanged()
		{
			string orig = "def abc";
			string rev = "zyx abc";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(3, diffResult.Parts.Count);
			Assert.AreEqual("def", diffResult.Parts[0].Text);
			Assert.AreEqual("del", diffResult.Parts[0].Action);
			Assert.AreEqual("zyx", diffResult.Parts[1].Text);
			Assert.AreEqual("add", diffResult.Parts[1].Action);
			Assert.AreEqual(" abc", diffResult.Parts[2].Text);
			Assert.AreEqual("nc", diffResult.Parts[2].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentPhraseOneWordAtMiddleDiff_ReturnDifferenceTypeChanged()
		{
			string orig = "abc def 123";
			string rev = "abc zyx 123";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(4, diffResult.Parts.Count);
			Assert.AreEqual("abc ", diffResult.Parts[0].Text);
			Assert.AreEqual("nc", diffResult.Parts[0].Action);
			Assert.AreEqual("def", diffResult.Parts[1].Text);
			Assert.AreEqual("del", diffResult.Parts[1].Action);
			Assert.AreEqual("zyx", diffResult.Parts[2].Text);
			Assert.AreEqual("add", diffResult.Parts[2].Action);
			Assert.AreEqual(" 123", diffResult.Parts[3].Text);
			Assert.AreEqual("nc", diffResult.Parts[3].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentSpaceAddedDiff_ReturnDifferenceTypeChanged()
		{
			string orig = "abcdef";
			string rev = "abc def";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(3, diffResult.Parts.Count);
			Assert.AreEqual("abc", diffResult.Parts[0].Text);
			Assert.AreEqual("nc", diffResult.Parts[0].Action);
			Assert.AreEqual(" ", diffResult.Parts[1].Text);
			Assert.AreEqual("add", diffResult.Parts[1].Action);
			Assert.AreEqual("def", diffResult.Parts[2].Text);
			Assert.AreEqual("nc", diffResult.Parts[2].Action);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentSpaceDeletedDiff_ReturnDifferenceTypeChanged()
		{
			string orig = "abc def";
			string rev = "abcdef";
			FreeFormStringDifferenceDetector detector = new FreeFormStringDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(FreeFormStringDifferenceResult));
			FreeFormStringDifferenceResult diffResult = (FreeFormStringDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
			Assert.AreEqual(3, diffResult.Parts.Count);
			Assert.AreEqual("abc", diffResult.Parts[0].Text);
			Assert.AreEqual("nc", diffResult.Parts[0].Action);
			Assert.AreEqual(" ", diffResult.Parts[1].Text);
			Assert.AreEqual("del", diffResult.Parts[1].Action);
			Assert.AreEqual("def", diffResult.Parts[2].Text);
			Assert.AreEqual("nc", diffResult.Parts[2].Action);
		}


	}
}
