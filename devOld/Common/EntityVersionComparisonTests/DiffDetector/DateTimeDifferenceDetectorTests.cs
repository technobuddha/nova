using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class DateTimeDifferenceDetectorTests
	{
		DateTime defaultValue = DateTime.MinValue;

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_NoneReturned()
		{
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_IncludeNoChange_ReturnDifferenceTypeNull()
		{
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Null, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_ReturnDifferenceTypeRemoved()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_IncludeNoChange_ReturnDifferenceTypeRemoved()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_ReturnDifferenceTypeAdded()
		{
			DateTime rev = new DateTime(2000, 1, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_IncludeNoChange_ReturnDifferenceTypeAdded()
		{
			DateTime rev = new DateTime(2000, 1, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_NoneReturned()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTime rev = new DateTime(2000, 1, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_IncludeNoChange_ReturnDifferenceTypeUnchanged()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTime rev = new DateTime(2000, 1, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Unchanged, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_ReturnDifferenceTypeChanged()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTime rev = new DateTime(2000, 2, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_IncludeNoChange_ReturnDifferenceTypeChanged()
		{
			DateTime orig = new DateTime(2000, 1, 1);
			DateTime rev = new DateTime(2000, 2, 1);
			DateTimeDifferenceDetector detector = new DateTimeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(DateTimeDifferenceResult));
			DateTimeDifferenceResult diffResult = (DateTimeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}


	}
}
