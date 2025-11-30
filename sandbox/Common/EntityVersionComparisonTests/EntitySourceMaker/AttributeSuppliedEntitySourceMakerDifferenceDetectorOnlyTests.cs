using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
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
	/// Tests classes that only provide DifferenceDetectors.
	/// </summary>
	[TestClass]
	public class AttributeSuppliedEntitySourceMakerDifferenceDetectorOnlyTests
	{
// ---- DATA FOR THESE TESTS ----------------------------------

		[DifferenceDetector(typeof(EntityDifferenceDetector))]
		class ClassWithoutKey
		{
			[DifferenceDetector(typeof(EnumeratedStringDifferenceDetector))]
			public string LastName { get; set; }
			public int PropertyWithoutADetector { get; set; }
		}
		class SubclassWithoutKey : ClassWithoutKey
		{
			[DifferenceDetector(typeof(IntegerDifferenceDetector))]
			public int Age{ get; set; }
		}

		[DifferenceDetector(typeof(EntityDifferenceDetector))]
		class ClassWithKey
		{
			[KeyAttribute]
			public string Key { get; set; }
			[DifferenceDetector(typeof(EnumeratedStringDifferenceDetector))]
			public string LastName { get; set; }
			public int PropertyWithoutADetector { get; set; }
		}

		class SubclassWithKey : ClassWithKey
		{
			[DifferenceDetector(typeof(IntegerDifferenceDetector))]
			public int Age{ get; set; }
		}

		class ClassWithoutKeyAndWithoutDetector
		{
			public string LastName { get; set; }
		}


		[DifferenceDetector(typeof(EntityDifferenceDetector))]
		class ClassUsingDefaultDetectorsOnProperties
		{
			[DifferenceDetector()]
			public string EnumeratedExpected { get; set; }
			[DifferenceDetector()]
			public int IntegerExpected { get; set; }
			[DifferenceDetector()]
			public double DoubleExpected { get; set; }
			[DifferenceDetector()]
			public bool BooleanExpected { get; set; }
		}

		[DifferenceDetector()]
		class ClassUsingDefaultDetectorsOnAttribute
		{
			[DifferenceDetector(typeof(EnumeratedStringDifferenceDetector))]
			public string LastName { get; set; }
		}

		/// <summary>
		/// For IEntitySourceWithChildren implementations.
		/// They should be able to create EntitySources from the Children property.
		/// </summary>
		[DifferenceDetector()]
		class ContainerWithKey : KeyedEntity
		{
			public ContainerWithKey(string key) : base(key)
			{

			}
			[DifferenceDetector()]
			public string Name { get; set; }

			[ChildrenForDifferenceTree]
			public List<ContainerWithKeyChild> Children
			{
				get { return _children; }
			}
			private List<ContainerWithKeyChild> _children = new List<ContainerWithKeyChild>();
		}

		[DifferenceDetector()]
		class ContainerWithKeyChild : KeyedEntity
		{
			public ContainerWithKeyChild(string key) : base(key)
			{

			}
			[DifferenceDetector()]
			public string Description { get; set; }
		}

		/// <summary>
		/// For IEntitySourceWithChildren implementations.
		/// They should be able to create EntitySources from the Children property.
		/// </summary>
		[DifferenceDetector()]
		class KeyedContainerNoKeyChildren : KeyedEntity
		{
			public KeyedContainerNoKeyChildren(string key) : base(key)
			{

			}
			[DifferenceDetector()]
			public string Name { get; set; }

			[ChildrenForDifferenceTree]
			public List<ContainerChildWithoutKey> Children
			{
				get { return _children; }
			}
			private List<ContainerChildWithoutKey> _children = new List<ContainerChildWithoutKey>();
		}

		[DifferenceDetector()]
		class ContainerChildWithoutKey
		{
			[DifferenceDetector()]
			public string Description { get; set; }
		}

		[DifferenceDetector]
		class ContainerUsingValueReader
		{
			[DifferenceDetector(ValueReaderType = typeof(InSquareBracketsValueReader))]
			public string Description { get; set; }

		}
		class InSquareBracketsValueReader : IValueReader
		{
			public object GetValue(object originalValue, object entity, string propertyName)
			{
				return String.Format("[{0}]", originalValue);
			}

			public bool ResultType(out Type type)
			{
				type = null;
				return false;
			}
		}

		// --- SUPPORT FUNCTIONS -----------------------------------
		void CheckPropertyDetectorSource(IEntityDifferenceDetector entityDifferenceDetector,
			int propertyIndex, object entity,
			string expectedFieldName, object expectedFieldValue, Type expectedDifferenceDetectorType)
		{
			Assert.IsTrue(propertyIndex < entityDifferenceDetector.Properties.Count);
			IPropertyDifferenceSource propertyDifferenceSource = entityDifferenceDetector.Properties[propertyIndex];
			Assert.IsNotNull(propertyDifferenceSource);
			Assert.AreEqual(expectedFieldName, propertyDifferenceSource.GetName());
			Assert.AreEqual(expectedFieldValue, propertyDifferenceSource.GetValue(entity));
			Assert.IsInstanceOfType(propertyDifferenceSource.DifferenceDetector, expectedDifferenceDetectorType);

		}

		void CheckEntitySourceWithoutKey(IEntitySource entitySource, Type entityType, object entity)
		{
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySource));
			Assert.IsNotInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNotNull(entitySource.EntityDifferenceDetector);
			Assert.IsInstanceOfType(entitySource.EntityDifferenceDetector, typeof(EntityDifferenceDetector));
			Assert.IsNull(entitySource.EntitySimilarityDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);

		}

		void CheckEntitySourceWithKey(IEntitySource entitySource, Type entityType,
			object entity, string keyValue)
		{
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNotNull(entitySource.EntityDifferenceDetector);
			Assert.IsInstanceOfType(entitySource.EntityDifferenceDetector, typeof(EntityDifferenceDetector));
			Assert.IsNull(entitySource.EntitySimilarityDetector);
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

			EntityDifferenceDetector entityDifferenceDetector = (EntityDifferenceDetector)entitySource.EntityDifferenceDetector;
			Assert.AreEqual(1, entityDifferenceDetector.Properties.Count);
			CheckPropertyDetectorSource(entityDifferenceDetector, 0, entity,
				nameof(ClassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringDifferenceDetector));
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

			EntityDifferenceDetector entityDifferenceDetector = (EntityDifferenceDetector)entitySource.EntityDifferenceDetector;
			Assert.AreEqual(2, entityDifferenceDetector.Properties.Count);
			CheckPropertyDetectorSource(entityDifferenceDetector, 0, entity,
				nameof(SubclassWithoutKey.Age), ageFieldValue, typeof(IntegerDifferenceDetector));
			CheckPropertyDetectorSource(entityDifferenceDetector, 1, entity,
				nameof(SubclassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringDifferenceDetector));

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
			EntityDifferenceDetector entityDifferenceDetector = (EntityDifferenceDetector)entitySource.EntityDifferenceDetector;
			Assert.AreEqual(1, entityDifferenceDetector.Properties.Count);
			CheckPropertyDetectorSource(entityDifferenceDetector, 0, entity,
				nameof(SubclassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringDifferenceDetector));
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
			EntityDifferenceDetector entityDifferenceDetector = (EntityDifferenceDetector)entitySource.EntityDifferenceDetector;
			Assert.AreEqual(2, entityDifferenceDetector.Properties.Count);
			CheckPropertyDetectorSource(entityDifferenceDetector, 0, entity,
				nameof(SubclassWithoutKey.Age), ageFieldValue, typeof(IntegerDifferenceDetector));
			CheckPropertyDetectorSource(entityDifferenceDetector, 1, entity,
				nameof(SubclassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringDifferenceDetector));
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

			EntityDifferenceDetector entityDifferenceDetector = (EntityDifferenceDetector)entitySource.EntityDifferenceDetector;
			Assert.AreEqual(4, entityDifferenceDetector.Properties.Count);
			CheckPropertyDetectorSource(entityDifferenceDetector, 0, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.EnumeratedExpected), 
				enumeratedFieldValue, typeof(EnumeratedStringDifferenceDetector));
			CheckPropertyDetectorSource(entityDifferenceDetector, 1, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.IntegerExpected), 
				integerFieldValue, typeof(IntegerDifferenceDetector));
			CheckPropertyDetectorSource(entityDifferenceDetector, 2, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.DoubleExpected), 
				doubleFieldValue, typeof(DoubleDifferenceDetector));
			CheckPropertyDetectorSource(entityDifferenceDetector, 3, entity,
				nameof(ClassUsingDefaultDetectorsOnProperties.BooleanExpected), 
				booleanFieldValue, typeof(BooleanDifferenceDetector));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateWithDefaultEntityDifferenceDetector()
		{
			const string lastNameFieldValue = "LastName";
			Type entityType = typeof(ClassUsingDefaultDetectorsOnAttribute);
			ClassUsingDefaultDetectorsOnAttribute entity = new ClassUsingDefaultDetectorsOnAttribute()
			{ LastName = lastNameFieldValue };
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithoutKey(entitySource, entityType, entity);

			EntityDifferenceDetector entityDifferenceDetector = (EntityDifferenceDetector)entitySource.EntityDifferenceDetector;
			Assert.AreEqual(1, entityDifferenceDetector.Properties.Count);
			CheckPropertyDetectorSource(entityDifferenceDetector, 0, entity,
				nameof(ClassWithoutKey.LastName), lastNameFieldValue, typeof(EnumeratedStringDifferenceDetector));
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateWithZeroChildren()
		{
			const string keyValue = "Key1";
			const string nameValue = "Name";
			Type entityType = typeof(ContainerWithKey);
			ContainerWithKey entity = new ContainerWithKey(keyValue)
			{
				Name = nameValue
			};

			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();

			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> childrenEntitySources = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(childrenEntitySources);
			Assert.AreEqual(0, childrenEntitySources.Count);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateWithTwoChildrenWithoutKeys()
		{
			const string keyValue = "Key1";
			const string nameValue = "Name";
			const string childDescriptionValue = "Description";
			const string childDescriptionValue2 = "Description2";
			Type entityType = typeof(KeyedContainerNoKeyChildren);
			KeyedContainerNoKeyChildren entity = new KeyedContainerNoKeyChildren(keyValue)
			{
				Name = nameValue
			};
			ContainerChildWithoutKey child1 = new ContainerChildWithoutKey()
			{
				 Description = childDescriptionValue
			};
			entity.Children.Add(child1);
			ContainerChildWithoutKey child2 = new ContainerChildWithoutKey()
			{
				 Description = childDescriptionValue2
			};
			entity.Children.Add(child2);

			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			//EntityConfiguration configuration = new EntityConfiguration(entityType);
			//configuration.KeyRetrievalHandler = (e) => ((KeyedContainerNoKeyChildren)e).Key.ToString();
			//configuration.EnumerateChildEntitiesHandler = (c, e, f) => ((KeyedContainerNoKeyChildren)e).Children;
			//BaseRegisteredTypeEntitySourceMaker.AttachChildrenEntitySourceMakerHandler(configuration);
			//maker.Register(configuration);

			//maker.Register(new EntityConfiguration(typeof(ContainerWithKeyChild)));

			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> childrenEntitySources = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(childrenEntitySources);
			Assert.AreEqual(2, childrenEntitySources.Count);
			Assert.IsInstanceOfType(childrenEntitySources[0], typeof(IEntitySource));
			IEntitySource childEntitySource1 = childrenEntitySources[0];
			Assert.IsNotInstanceOfType(childEntitySource1, typeof(IIdentityEntitySource));
			Assert.AreSame(child1, childEntitySource1.Entity);
			Assert.IsInstanceOfType(childrenEntitySources[1], typeof(IEntitySource));
			IEntitySource childEntitySource2 = childrenEntitySources[1];
			Assert.IsNotInstanceOfType(childEntitySource2, typeof(IIdentityEntitySource));
			Assert.AreSame(child2, childEntitySource2.Entity);
		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateWithTwoChildrenWithKeys()
		{
			const string keyValue = "Key1";
			const string nameValue = "Name";
			const string childKeyValue = "Key2";
			const string childDescriptionValue = "Description";
			const string childKeyValue2 = "Key3";
			const string childDescriptionValue2 = "Description2";
			Type entityType = typeof(ContainerWithKey);
			ContainerWithKey entity = new ContainerWithKey(keyValue)
			{
				Name = nameValue
			};
			ContainerWithKeyChild child1 = new ContainerWithKeyChild(childKeyValue)
			{
				 Description = childDescriptionValue
			};
			entity.Children.Add(child1);
			ContainerWithKeyChild child2 = new ContainerWithKeyChild(childKeyValue2)
			{
				 Description = childDescriptionValue2
			};
			entity.Children.Add(child2);

			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();

			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> childrenEntitySources = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(childrenEntitySources);
			Assert.AreEqual(2, childrenEntitySources.Count);
			Assert.IsInstanceOfType(childrenEntitySources[0], typeof(IIdentityEntitySource));
			IIdentityEntitySource childEntitySource1 = (IIdentityEntitySource)childrenEntitySources[0];
			Assert.AreSame(child1, childEntitySource1.Entity);
			Assert.AreEqual(childKeyValue, childEntitySource1.Key);
			Assert.IsInstanceOfType(childrenEntitySources[1], typeof(IIdentityEntitySource));
			IIdentityEntitySource childEntitySource2 = (IIdentityEntitySource)childrenEntitySources[1];
			Assert.AreSame(child2, childEntitySource2.Entity);
			Assert.AreEqual(childKeyValue2, childEntitySource2.Key);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateClassUsingValueReader()
		{
			const string descriptionValue = "Description";
			Type entityType = typeof(ContainerUsingValueReader);
			ContainerUsingValueReader entity = new ContainerUsingValueReader() { Description = descriptionValue };
			AttributeSuppliedEntitySourceMaker maker = new AttributeSuppliedEntitySourceMaker();
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			CheckEntitySourceWithoutKey(entitySource, entityType, entity);

			EntityDifferenceDetector entityDifferenceDetector = (EntityDifferenceDetector)entitySource.EntityDifferenceDetector;
			Assert.AreEqual(1, entityDifferenceDetector.Properties.Count);
			Assert.IsNotNull(entityDifferenceDetector.Properties[0].ValueReader);
			Assert.IsInstanceOfType(entityDifferenceDetector.Properties[0].ValueReader, typeof(InSquareBracketsValueReader));

			CheckPropertyDetectorSource(entityDifferenceDetector, 0, entity,
				nameof(ContainerUsingValueReader.Description), "[" + descriptionValue + "]", typeof(EnumeratedStringDifferenceDetector));
		}
	}
}
