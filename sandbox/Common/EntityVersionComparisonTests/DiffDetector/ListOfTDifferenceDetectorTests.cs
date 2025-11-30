using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class ListOfTDifferenceDetectorTests
	{
		IEnumerable<string> defaultValue = null;

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_NoneReturned()
		{
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				null, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_IncludeNoChange_ReturnDifferenceTypeNull()
		{
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				null, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Null, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_ReturnDifferenceTypeRemoved()
		{
			IEnumerable<string> orig = new List<string> { "1", "2" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_IncludeNoChange_ReturnDifferenceTypeRemoved()
		{
			IEnumerable<string> orig = new List<string> { "1", "2" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(defaultValue, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_ReturnDifferenceTypeAdded()
		{
			IEnumerable<string> rev = new List<string> { "1", "2" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_IncludeNoChange_ReturnDifferenceTypeAdded()
		{
			IEnumerable<string> rev = new List<string> { "1", "2" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(defaultValue, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_NoneReturned()
		{
			IEnumerable<string> orig = new List<string> { "1", "2" };
			IEnumerable<string> rev = new List<string> { "1", "2" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_IncludeNoChange_ReturnDifferenceTypeUnchanged()
		{
			IEnumerable<string> orig = new List<string> { "1", "2" };
			IEnumerable<string> rev = new List<string> { "1", "2" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Unchanged, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentValuesSameCount_ReturnDifferenceTypeChanged()
		{
			IEnumerable<string> orig = new List<string> { "1", "2" };
			IEnumerable<string> rev = new List<string> { "3", "4" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentValuesSameCount_IncludeNoChange_ReturnDifferenceTypeChanged()
		{
			IEnumerable<string> orig = new List<string> { "1", "2" };
			IEnumerable<string> rev = new List<string> { "1", "4" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentOrigZeroRevTwo_ReturnDifferenceTypeChanged()
		{
			IEnumerable<string> orig = new List<string> {  };
			IEnumerable<string> rev = new List<string> { "3", "4" };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void DifferentTwoOrigZeroRev_ReturnDifferenceTypeChanged()
		{
			IEnumerable<string> orig = new List<string> { "1", "2" };
			IEnumerable<string> rev = new List<string> { };
			EnumerableOfTDifferenceDetector<string> detector = new EnumerableOfTDifferenceDetector<string>();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(ListOfTDifferenceResult<string>));
			ListOfTDifferenceResult<string> diffResult = (ListOfTDifferenceResult<string>)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(orig, diffResult.Original);
			Assert.AreEqual(rev, diffResult.Revision);
		}

	}
}
