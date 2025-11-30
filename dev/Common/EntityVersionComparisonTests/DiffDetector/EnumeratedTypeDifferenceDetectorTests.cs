using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	public enum TestEnum
	{
		Enum0,
		Enum1,
		Enum2,
		Enum3
	}

	[TestClass]
	public class EnumeratedTypeDifferenceDetectorTests
	{
		TestEnum defaultValue = TestEnum.Enum0;

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_NoneReturned()
		{
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void BothNull_IncludeNoChange_ReturnDifferenceTypeNull()
		{
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Null, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(defaultValue), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(defaultValue), diffResult.Revision);
			Assert.IsNull(diffResult.EnumeratedTypeName);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_ReturnDifferenceTypeRemoved()
		{
			TestEnum orig = TestEnum.Enum1;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(orig), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(defaultValue), diffResult.Revision);
			Assert.AreEqual(typeof(TestEnum).FullName, diffResult.EnumeratedTypeName);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OrigNull_IncludeNoChange_ReturnDifferenceTypeRemoved()
		{
			TestEnum orig = TestEnum.Enum1;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, null, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Removed, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(orig), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(defaultValue), diffResult.Revision);
			Assert.AreEqual(typeof(TestEnum).FullName, diffResult.EnumeratedTypeName);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_ReturnDifferenceTypeAdded()
		{
			TestEnum rev = TestEnum.Enum1;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(defaultValue), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(rev), diffResult.Revision);
			Assert.AreEqual(typeof(TestEnum).FullName, diffResult.EnumeratedTypeName);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void RevNull_IncludeNoChange_ReturnDifferenceTypeAdded()
		{
			TestEnum rev = TestEnum.Enum1;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				null, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Added, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(defaultValue), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(rev), diffResult.Revision);
			Assert.AreEqual(typeof(TestEnum).FullName, diffResult.EnumeratedTypeName);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_NoneReturned()
		{
			TestEnum orig = TestEnum.Enum1;
			TestEnum rev = TestEnum.Enum1;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Identical_IncludeNoChange_ReturnDifferenceTypeUnchanged()
		{
			TestEnum orig = TestEnum.Enum1;
			TestEnum rev = TestEnum.Enum1;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Unchanged, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(orig), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(rev), diffResult.Revision);
			Assert.AreEqual(typeof(TestEnum).FullName, diffResult.EnumeratedTypeName);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_ReturnDifferenceTypeChanged()
		{
			TestEnum orig = TestEnum.Enum1;
			TestEnum rev = TestEnum.Enum2;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, false, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(orig), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(rev), diffResult.Revision);
			Assert.AreEqual(typeof(TestEnum).FullName, diffResult.EnumeratedTypeName);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Different_IncludeNoChange_ReturnDifferenceTypeChanged()
		{
			TestEnum orig = TestEnum.Enum1;
			TestEnum rev = TestEnum.Enum2;
			EnumeratedTypeDifferenceDetector detector = new EnumeratedTypeDifferenceDetector();
			List<IDifferenceResult> results = detector.Differences(
				orig, rev, true, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			Assert.IsInstanceOfType(results[0], typeof(EnumeratedTypeDifferenceResult));
			EnumeratedTypeDifferenceResult diffResult = (EnumeratedTypeDifferenceResult)results[0];
			Assert.AreEqual(DifferenceType.Changed, diffResult.DifferenceType);
			Assert.AreEqual(Convert.ToInt32(orig), diffResult.Original);
			Assert.AreEqual(Convert.ToInt32(rev), diffResult.Revision);
			Assert.AreEqual(typeof(TestEnum).FullName, diffResult.EnumeratedTypeName);
		}


	}
}
