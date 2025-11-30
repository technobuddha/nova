using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparisonTests.EntitySourceMaker
{
	/// <summary>
	/// Tests classes that only provide SimilarityDetectors.
	/// </summary>
	[TestClass]
	public class AttributeSuppliedEntitySourceMakerSimilarityDetectorOnlyTests
	{
// ---- DATA FOR THESE TESTS ----------------------------------

		[SimilarityDetector(typeof(EntitySimilarityDetector))]
		class ClassWithoutKey
		{
			[SimilarityDetector(typeof(EnumeratedStringSimilarityDetector))]
			public string LastName { get; set; }

			public int PropertyWithoutADetector { get; set; }
		}
		class SubclassWithoutKey : ClassWithoutKey
		{
			[SimilarityDetector(typeof(IntegerSimilarityDetector))]
			public int Age{ get; set; }
		}

		[SimilarityDetector(typeof(EntitySimilarityDetector))]
		class ClassWithKey
		{
			[KeyAttribute]
			public string Key { get; set; }
			[SimilarityDetector(typeof(EnumeratedStringSimilarityDetector))]
			public string LastName { get; set; }
			public int PropertyWithoutADetector { get; set; }
		}

		class SubclassWithKey : ClassWithKey
		{
			[SimilarityDetector(typeof(IntegerSimilarityDetector))]
			public int Age{ get; set; }
		}

		class ClassWithoutKeyAndWithoutDetector
		{
			public string LastName { get; set; }
		}

		[SimilarityDetector(typeof(EntitySimilarityDetector))]
		class ClassUsingDefaultDetectorsOnProperties
		{
			[SimilarityDetector()]
			public string EnumeratedExpected { get; set; }
			[SimilarityDetector()]
			public int IntegerExpected { get; set; }
			[SimilarityDetector()]
			public double DoubleExpected { get; set; }
			[SimilarityDetector()]
			public bool BooleanExpected { get; set; }
		}


		[SimilarityDetector()]
		class ClassUsingDefaultDetectorsOnAttribute
		{
			[SimilarityDetector(typeof(EnumeratedStringSimilarityDetector))]
			public string LastName { get; set; }
		}


// --- SUPPORT FUNCTIONS -----------------------------------
		void CheckPropertyDetectorSource(IEntitySimilarityDetector entitySimilarityDetector,
			int propertyIndex, object entity,
			string expectedFieldName, object expectedFieldValue, Type expectedSimilarityDetectorType)
		{
			Assert.IsTrue(propertyIndex < entitySimilarityDetector.Properties.Count);
			IPropertySimilaritySource propertySimilaritySource = entitySimilarityDetector.Properties[propertyIndex];
			Assert.IsNotNull(propertySimilaritySource);
			Assert.AreEqual(expectedFieldName, propertySimilaritySource.GetName());
			Assert.AreEqual(expectedFieldValue, propertySimilaritySource.GetValue(entity));
			Assert.IsInstanceOfType(propertySimilaritySource.SimilarityDetector, expectedSimilarityDetectorType);

		}

		void CheckEntitySourceWithoutKey(IEntitySource entitySource, Type entityType, object entity)
		{
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySource));
			Assert.IsNotInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNotNull(entitySource.EntitySimilarityDetector);
			Assert.IsInstanceOfType(entitySource.EntitySimilarityDetector, typeof(EntitySimilarityDetector));
			Assert.IsNull(entitySource.EntityDifferenceDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);

		}

		void CheckEntitySourceWithKey(IEntitySource entitySource, Type entityType,
			object entity, string keyValue)
		{
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNotNull(entitySource.EntitySimilarityDetector);
			Assert.IsInstanceOfType(entitySource.EntitySimilarityDetector, typeof(EntitySimilarityDetector));
			Assert.IsNull(entitySource.EntityDifferenceDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);
			PropertyInfo pi = entityType.GetProperty("Key");
			Assert.IsNotNull(pi);
			// NOVA-2183 - USE THE 4.0 VERSION
			//Assert.AreEqual(keyValue, pi.GetValue(entity));
			Assert.AreEqual(keyValue, pi.GetValue(entity, null));
		}
		// --- TEST METHODS ----------------------------------------


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SupportsTypeIsFalseWhenNoAttribute()
		{
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			Assert.IsFalse(maker.SupportsType(typeof(ClassWithoutKeyAndWithoutDetector)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SupportsTypeIsTrueClassWithoutKey()
		{
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			Assert.IsTrue(maker.SupportsType(typeof(ClassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SupportsTypeIsTrueSubclassWithoutKey()
		{
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			Assert.IsTrue(maker.SupportsType(typeof(SubclassWithoutKey)));
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateClassWithoutKeyAndWithoutDetectorError()
		{
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			try
			{
				maker.Create(typeof(ClassWithoutKeyAndWithoutDetector), new ClassWithoutKeyAndWithoutDetector(), new MockEntitySourceMakerFactory());
				Assert.Fail("Expected ArgumentException");
			}
			catch (ArgumentException)
			{

			}
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredClassWithoutKey()
		{
			const string lastNameFieldValue = "LastName";
			Type entityType = typeof(ClassWithoutKey);
			ClassWithoutKey entity = new ClassWithoutKey() { LastName = lastNameFieldValue };
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithoutKey(entitySource, entityType, entity);

			EntitySimilarityDetector entitySimilarityDetector = (EntitySimilarityDetector)entitySource.EntitySimilarityDetector;
			Assert.AreEqual(1, entitySimilarityDetector.Properties.Count);
			CheckPropertyDetectorSource(entitySimilarityDetector, 0, entity,
				nameof(ClassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringSimilarityDetector));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredSubclassWithoutKey()
		{
			const string lastNameFieldValue = "LastName";
			const int ageFieldValue = 38;
			Type entityType = typeof(SubclassWithoutKey);
			SubclassWithoutKey entity = new SubclassWithoutKey() { LastName = lastNameFieldValue, Age = ageFieldValue };
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithoutKey(entitySource, entityType, entity);

			EntitySimilarityDetector entitySimilarityDetector = (EntitySimilarityDetector)entitySource.EntitySimilarityDetector;
			Assert.AreEqual(2, entitySimilarityDetector.Properties.Count);
			CheckPropertyDetectorSource(entitySimilarityDetector, 0, entity,
				nameof(SubclassWithoutKey.Age), ageFieldValue, typeof(IntegerSimilarityDetector));
			CheckPropertyDetectorSource(entitySimilarityDetector, 1, entity,
				nameof(SubclassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringSimilarityDetector));

		}
		
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredClassWithKeyUsingPropertyNameForKeyRetrieval()
		{
			const string keyValue = "key";
			const string lastNameFieldValue = "LastName";
			Type entityType = typeof(ClassWithKey);
			ClassWithKey entity = new ClassWithKey()
			{
				Key = keyValue,
				LastName = lastNameFieldValue
			};
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithKey(entitySource, entityType, entity, keyValue);
			EntitySimilarityDetector entitySimilarityDetector = (EntitySimilarityDetector)entitySource.EntitySimilarityDetector;
			Assert.AreEqual(1, entitySimilarityDetector.Properties.Count);
			CheckPropertyDetectorSource(entitySimilarityDetector, 0, entity,
				nameof(SubclassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringSimilarityDetector));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredSubclassWithKeyUsingPropertyNameForKeyRetrieval()
		{
			const string keyValue = "key";
			const string lastNameFieldValue = "LastName";
			const int ageFieldValue = 38;
			Type entityType = typeof(SubclassWithKey);
			SubclassWithKey entity = new SubclassWithKey()
			{
				Key = keyValue,
				LastName = lastNameFieldValue,
				Age = ageFieldValue
			};
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithKey(entitySource, entityType, entity, keyValue);
			EntitySimilarityDetector entitySimilarityDetector = (EntitySimilarityDetector)entitySource.EntitySimilarityDetector;
			Assert.AreEqual(2, entitySimilarityDetector.Properties.Count);
			CheckPropertyDetectorSource(entitySimilarityDetector, 0, entity,
				nameof(SubclassWithoutKey.Age), ageFieldValue, typeof(IntegerSimilarityDetector));
			CheckPropertyDetectorSource(entitySimilarityDetector, 1, entity,
				nameof(SubclassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringSimilarityDetector));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateWithDefaultProperties()
		{
			const string enumeratedFieldValue = "enum";
			const int integerFieldValue = 38;
			const double doubleFieldValue = 10.5;
			const bool booleanFieldValue = false;

			Type entityType = typeof(ClassUsingDefaultDetectorsOnProperties);
			ClassUsingDefaultDetectorsOnProperties entity = new ClassUsingDefaultDetectorsOnProperties()
			{
				EnumeratedExpected = enumeratedFieldValue,
			   IntegerExpected = integerFieldValue,
				DoubleExpected = doubleFieldValue,
				BooleanExpected = booleanFieldValue
			};
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithoutKey(entitySource, entityType, entity);

			EntitySimilarityDetector entitySimilarityDetector = (EntitySimilarityDetector)entitySource.EntitySimilarityDetector;
			Assert.AreEqual(4, entitySimilarityDetector.Properties.Count);
			CheckPropertyDetectorSource(entitySimilarityDetector, 0, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.EnumeratedExpected), 
				enumeratedFieldValue, typeof(EnumeratedStringSimilarityDetector));
			CheckPropertyDetectorSource(entitySimilarityDetector, 1, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.IntegerExpected), 
				integerFieldValue, typeof(IntegerSimilarityDetector));
			CheckPropertyDetectorSource(entitySimilarityDetector, 2, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.DoubleExpected), 
				doubleFieldValue, typeof(DoubleSimilarityDetector));
			CheckPropertyDetectorSource(entitySimilarityDetector, 3, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.BooleanExpected), 
				booleanFieldValue, typeof(BooleanSimilarityDetector));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateWithDefaultEntitySimilarityDetector()
		{
			const string lastNameFieldValue = "LastName";
			Type entityType = typeof(ClassUsingDefaultDetectorsOnAttribute);
			ClassUsingDefaultDetectorsOnAttribute entity = new ClassUsingDefaultDetectorsOnAttribute()
			{ LastName = lastNameFieldValue };
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithoutKey(entitySource, entityType, entity);

			EntitySimilarityDetector entitySimilarityDetector = (EntitySimilarityDetector)entitySource.EntitySimilarityDetector;
			Assert.AreEqual(1, entitySimilarityDetector.Properties.Count);
			CheckPropertyDetectorSource(entitySimilarityDetector, 0, entity,
				nameof(ClassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringSimilarityDetector));
		}


	}
}
