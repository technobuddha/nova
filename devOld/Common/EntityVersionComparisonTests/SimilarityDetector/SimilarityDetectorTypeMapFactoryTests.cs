using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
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
	public class SimilarityDetectorTypeMapFactoryTests
	{
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeInteger()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.AreEqual(typeof(IntegerSimilarityDetector), factory.GetMappedType(typeof(int)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeDouble()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.AreEqual(typeof(DoubleSimilarityDetector), factory.GetMappedType(typeof(double)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeBoolean()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.AreEqual(typeof(BooleanSimilarityDetector), factory.GetMappedType(typeof(bool)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeString()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.AreEqual(typeof(EnumeratedStringSimilarityDetector), factory.GetMappedType(typeof(string)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeEnumerated()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.AreEqual(typeof(EnumeratedTypeSimilarityDetector), factory.GetMappedType(typeof(System.DateTimeKind)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeDateTime()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.AreEqual(typeof(DateTimeSimilarityDetector), factory.GetMappedType(typeof(DateTime)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeClass()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.AreEqual(typeof(EntitySimilarityDetector), factory.GetMappedType(typeof(System.Console)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void GetMappedTypeUnknown()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			Assert.IsNull(factory.GetMappedType(typeof(byte)));
		}

		class Int16SimilarityDetector : BaseTypedValueSimilarityDetector<short>
		{
			public override int SimilarityRatingWithCorrectTypes(short value1, short value2)
			{
				throw new NotImplementedException();
			}
			protected override short CleanupValue(object value)
			{
				return Convert.ToInt16(value);
			}


			protected override short DefaultValue()
			{
				return 0;
			}
		}

		class ShortIntSimilarityDetector : Int16SimilarityDetector
		{

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void MapNewTypeThenGetMappedType()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			factory.Map(typeof(short), typeof(Int16SimilarityDetector));
			Assert.AreEqual(typeof(Int16SimilarityDetector), factory.GetMappedType(typeof(short)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void MapOverwriteThenGetMappedType()
		{
			SimilarityDetectorTypeMapFactory factory =
				new SimilarityDetectorTypeMapFactory();
			factory.Map(typeof(short), typeof(Int16SimilarityDetector));
			factory.Map(typeof(short), typeof(ShortIntSimilarityDetector));
			Assert.AreEqual(typeof(ShortIntSimilarityDetector), factory.GetMappedType(typeof(short)));
		}

	}
}
