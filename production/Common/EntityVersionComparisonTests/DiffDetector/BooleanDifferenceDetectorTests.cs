using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class BooleanDifferenceDetectorTests
	{
		bool defaultValue = false;

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_NoneReturned()
		{
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_IncludeNoChange_ReturnDifferenceTypeNull()
		{
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Null, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_ReturnDifferenceTypeRemoved()
		{
			bool orig = true;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_IncludeNoChange_ReturnDifferenceTypeRemoved()
		{
			bool orig = true;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_ReturnDifferenceTypeAdded()
		{
			bool rev = false;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_IncludeNoChange_ReturnDifferenceTypeAdded()
		{
			bool rev = false;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_NoneReturned()
		{
			bool orig = true;
			bool rev = true;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_IncludeNoChange_ReturnDifferenceTypeUnchanged()
		{
			bool orig = true;
			bool rev = true;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Unchanged, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_ReturnDifferenceTypeChanged()
		{
			bool orig = true;
			bool rev = false;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_IncludeNoChange_ReturnDifferenceTypeChanged()
		{
			bool orig = true;
			bool rev = false;
			BooleanDifferenceDetector detector = new BooleanDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(BooleanDifferenceResult));
			BooleanDifferenceResult diffResult = (BooleanDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}


	}
}
