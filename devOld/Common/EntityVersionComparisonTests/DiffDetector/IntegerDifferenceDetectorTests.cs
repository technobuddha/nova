using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class IntegerDifferenceDetectorTests
	{
		int defaultValue = 0;

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_NoneReturned()
		{
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_IncludeNoChange_ReturnDifferenceTypeNull()
		{
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Null, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_ReturnDifferenceTypeRemoved()
		{
			int orig = 1;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_IncludeNoChange_ReturnDifferenceTypeRemoved()
		{
			int orig = 1;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_ReturnDifferenceTypeAdded()
		{
			int rev = 1;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_IncludeNoChange_ReturnDifferenceTypeAdded()
		{
			int rev = 1;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_NoneReturned()
		{
			int orig = 1;
			int rev = 1;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_IncludeNoChange_ReturnDifferenceTypeUnchanged()
		{
			int orig = 1;
			int rev = 1;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Unchanged, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_ReturnDifferenceTypeChanged()
		{
			int orig = 1;
			int rev = 2;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_IncludeNoChange_ReturnDifferenceTypeChanged()
		{
			int orig = 1;
			int rev = 2;
			IntegerDifferenceDetector detector = new IntegerDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(IntegerDifferenceResult));
			IntegerDifferenceResult diffResult = (IntegerDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}


	}
}
