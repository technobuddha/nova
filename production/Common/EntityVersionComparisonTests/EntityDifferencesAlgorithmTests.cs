using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.EntityVersionComparison;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	[TestClass]
	public class EntityDifferencesAlgorithmTests
	{
		private void AssertPropertyDifferenceResult<T, T1>(List<IDifferenceResult> results, int resultsIndex,
			string propertyName, object value1, object value2, DifferenceType differenceType)
			where T : BaseValueHoldingDifferenceResult<T1>
		{
			Assert.IsInstanceOfType(results[resultsIndex], typeof(PropertyDifferenceResult));
			PropertyDifferenceResult result0 = (PropertyDifferenceResult)results[resultsIndex];
			Assert.AreEqual(propertyName, result0.Property);
			Assert.AreEqual(1, result0.Differences.Count);
			Assert.IsInstanceOfType(result0.Differences[0], typeof(T));
			T childResult0 = (T) result0.Differences[0];
			Assert.AreEqual(differenceType, childResult0.DifferenceType);
			Assert.AreEqual(value1, childResult0.Original);
			Assert.AreEqual(value2, childResult0.Revision);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void NoProperties()
		{
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyIdentical()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = "abc";
			string value2 = value1;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyIdentical_IncludeNoChange()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = "abc";
			string value2 = value1;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			algorithm.IncludeNoChangeInProperties = true;
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, value1, value2, DifferenceType.Unchanged);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyChanged()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = "abc";
			string value2 = value1 + "def";
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, value1, value2, DifferenceType.Changed);

		}
		
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyAddedProperty1Omitted()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value2 = "def";
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, "", value2, DifferenceType.Added);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyAddedValue1IsNull()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = null;
			string value2 = "def";
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, "", value2, DifferenceType.Added);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyChangedValue1IsEmptyString()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = "";
			string value2 = "def";
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, "", value2, DifferenceType.Changed);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyRemovedProperty2Omitted()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = "abc";
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, value1, "", DifferenceType.Removed);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyRemovedValue2IsNull()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = "abc";
			string value2 = null;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, value1, "", DifferenceType.Removed);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneStringPropertyChangedValue2IsEmptyString()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			string value1 = "abc";
			string value2 = "";
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new EnumeratedStringDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, value1, "", DifferenceType.Changed);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIntegerPropertyIdentical()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			int value1 = 1;
			int value2 = value1;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new IntegerDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIntegerPropertyIdentical_IncludeNoChange()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			int value1 = 1;
			int value2 = value1;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new IntegerDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			algorithm.IncludeNoChangeInProperties = true;
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 0, propertyName1, value1, value2, DifferenceType.Unchanged);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIntegerPropertyAddedProperty1Omitted()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			int value2 = 200;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 0, propertyName1, 0, value2, DifferenceType.Added);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIntegerPropertyChangedValue1IsZero()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			int value1 = 0;
			int value2 = 200;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new IntegerDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 0, propertyName1, 0, value2, DifferenceType.Changed);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIntegerPropertyRemovedProperty2Omitted()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			int value1 = 100;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new IntegerDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);
			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 0, propertyName1, value1, 0, DifferenceType.Removed);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneIntegerPropertyChangedValue2IsEmptyInteger()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			int value1 = 100;
			int value2 = 0;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new IntegerDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 0, propertyName1, value1, 0, DifferenceType.Changed);

		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDoublePropertyIdentical()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			double value1 = 1.5;
			double value2 = value1;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new DoubleDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new DoubleDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDoublePropertyIdentical_IncludeNoChange()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			double value1 = 1.5;
			double value2 = value1;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new DoubleDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new DoubleDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			algorithm.IncludeNoChangeInProperties = true;
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<DoubleDifferenceResult, double>(
				results, 0, propertyName1, value1, value2, DifferenceType.Unchanged);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDoublePropertyAddedProperty1Omitted()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			double value2 = 200.0;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new DoubleDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<DoubleDifferenceResult, double>(
				results, 0, propertyName1, 0.0, value2, DifferenceType.Added);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDoublePropertyChangedValue1IsZero()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			double value1 = 0;
			double value2 = 200.0;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new DoubleDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new DoubleDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<DoubleDifferenceResult, double>(
				results, 0, propertyName1, 0.0, value2, DifferenceType.Changed);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDoublePropertyRemovedProperty2Omitted()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			double value1 = 100.0;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new DoubleDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<DoubleDifferenceResult, double>(
				results, 0, propertyName1, value1, 0.0, DifferenceType.Removed);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OneDoublePropertyChangedValue2IsEmptyDouble()
		{
			string propertyName1 = "name";
			string propertyName2 = propertyName1;
			double value1 = 100.0;
			double value2 = 0;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new DoubleDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new DoubleDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(1, results.Count);

			AssertPropertyDifferenceResult<DoubleDifferenceResult, double>(
				results, 0, propertyName1, value1, 0.0, DifferenceType.Changed);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void OnePropertyAddedOnePropertyRemoved()
		{
			string propertyName1 = "name1";
			string propertyName2 = "name2";
			int value1 = 100;
			int value2 = 200;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new IntegerDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(2, results.Count);

			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 0, propertyName1, value1, 0, DifferenceType.Removed);

			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 1, propertyName2, 0, value2, DifferenceType.Added);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void FourPropertyEntityIdentical()
		{
			string propertyName1 = "name1";
			string propertyName2 = "name2";
			string propertyName3 = "name3";
			string propertyName4 = "name4";
			string value1 = "abc";
			int value2 = 200;
			double value3 = 3.5;
			bool value4 = false;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			original.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			original.AddProperty(propertyName3, value3, new DoubleDifferenceDetector());
			original.AddProperty(propertyName4, value4, new BooleanDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			revision.AddProperty(propertyName3, value3, new DoubleDifferenceDetector());
			revision.AddProperty(propertyName4, value4, new BooleanDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(0, results.Count);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void FourPropertyEntityIdentical_IncludeNoChange()
		{
			string propertyName1 = "name1";
			string propertyName2 = "name2";
			string propertyName3 = "name3";
			string propertyName4 = "name4";
			string value1 = "abc";
			int value2 = 200;
			double value3 = 3.5;
			bool value4 = false;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			original.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			original.AddProperty(propertyName3, value3, new DoubleDifferenceDetector());
			original.AddProperty(propertyName4, value4, new BooleanDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			revision.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			revision.AddProperty(propertyName3, value3, new DoubleDifferenceDetector());
			revision.AddProperty(propertyName4, value4, new BooleanDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			algorithm.IncludeNoChangeInProperties = true;
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(4, results.Count);

			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, value1, value1, DifferenceType.Unchanged);
			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 1, propertyName2, value2, value2, DifferenceType.Unchanged);
			AssertPropertyDifferenceResult<DoubleDifferenceResult, double>(
				results, 2, propertyName3, value3, value3, DifferenceType.Unchanged);
			AssertPropertyDifferenceResult<BooleanDifferenceResult, bool>(
				results, 3, propertyName4, value4, value4, DifferenceType.Unchanged);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void FourPropertyEntityAllDifferent()
		{
			string propertyName1 = "name1";
			string propertyName2 = "name2";
			string propertyName3 = "name3";
			string propertyName4 = "name4";
			string value1 = "abc";
			int value2 = 200;
			double value3 = 3.5;
			bool value4 = false;
			string value1b = "def";
			int value2b = 300;
			double value3b = 38.5;
			bool value4b = true;
			EntitySource original = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			original.AddProperty(propertyName1, value1, new EnumeratedStringDifferenceDetector());
			original.AddProperty(propertyName2, value2, new IntegerDifferenceDetector());
			original.AddProperty(propertyName3, value3, new DoubleDifferenceDetector());
			original.AddProperty(propertyName4, value4, new BooleanDifferenceDetector());
			EntitySource revision = new EntitySource("EntityName", new KeyedEntity("key"), new EntityDifferenceDetector());
			revision.AddProperty(propertyName1, value1b, new EnumeratedStringDifferenceDetector());
			revision.AddProperty(propertyName2, value2b, new IntegerDifferenceDetector());
			revision.AddProperty(propertyName3, value3b, new DoubleDifferenceDetector());
			revision.AddProperty(propertyName4, value4b, new BooleanDifferenceDetector());
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
//			algorithm.IncludeNoChangeInProperties = true;
			List<IDifferenceResult> results = algorithm.Differences(original, revision,
				new MockEntitySourceMakerFactory());
			Assert.IsNotNull(results);
			Assert.AreEqual(4, results.Count);

			AssertPropertyDifferenceResult<EnumeratedStringDifferenceResult, string>(
				results, 0, propertyName1, value1, value1b, DifferenceType.Changed);
			AssertPropertyDifferenceResult<IntegerDifferenceResult, int>(
				results, 1, propertyName2, value2, value2b, DifferenceType.Changed);
			AssertPropertyDifferenceResult<DoubleDifferenceResult, double>(
				results, 2, propertyName3, value3, value3b, DifferenceType.Changed);
			AssertPropertyDifferenceResult<BooleanDifferenceResult, bool>(
				results, 3, propertyName4, value4, value4b, DifferenceType.Changed);

		}

	}
}
