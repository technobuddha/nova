using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;

namespace Eliza.Nova.Common.EntityVersionComparisonTests.DiffDetector
{
	[TestClass]
	public class DifferenceDetectorTypeMapFactoryTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeInteger()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.AreEqual(typeof(IntegerDifferenceDetector), factory.GetMappedType(typeof(int)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeDouble()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.AreEqual(typeof(DoubleDifferenceDetector), factory.GetMappedType(typeof(double)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeBoolean()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.AreEqual(typeof(BooleanDifferenceDetector), factory.GetMappedType(typeof(bool)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeString()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.AreEqual(typeof(EnumeratedStringDifferenceDetector), factory.GetMappedType(typeof(string)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeEnumerated()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.AreEqual(typeof(EnumeratedTypeDifferenceDetector), factory.GetMappedType(typeof(System.DateTimeKind)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeDateTime()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.AreEqual(typeof(DateTimeDifferenceDetector), factory.GetMappedType(typeof(DateTime)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeClass()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.AreEqual(typeof(EntityDifferenceDetector), factory.GetMappedType(typeof(System.Console)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeUnknown()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			Assert.IsNull(factory.GetMappedType(typeof(byte)));
		}

		class Int16DifferenceDetector : BaseValueDifferenceDetector<short>
		{
			protected override short CleanupValue(object value)
			{
				throw new NotImplementedException();
			}

			protected override IDifferenceResult CreateDifferenceResult(short cleanedOrig, short cleanedRev, DifferenceType differenceType,
				object originalValue, object revisionValue)
			{
				throw new NotImplementedException();
			}

			protected override short DefaultValue()
			{
				throw new NotImplementedException();
			}
		}

		class ShortIntDifferenceDetector : Int16DifferenceDetector
		{

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void MapNewTypeThenGetMappedType()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			factory.Map(typeof(short), typeof(Int16DifferenceDetector));
			Assert.AreEqual(typeof(Int16DifferenceDetector), factory.GetMappedType(typeof(short)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void MapOverwriteThenGetMappedType()
		{
			DifferenceDetectorTypeMapFactory factory =
				new DifferenceDetectorTypeMapFactory();
			factory.Map(typeof(short), typeof(Int16DifferenceDetector));
			factory.Map(typeof(short), typeof(ShortIntDifferenceDetector));
			Assert.AreEqual(typeof(ShortIntDifferenceDetector), factory.GetMappedType(typeof(short)));
		}

	}
}
