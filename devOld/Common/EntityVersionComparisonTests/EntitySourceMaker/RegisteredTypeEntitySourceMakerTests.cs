using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparisonTests.EntitySourceMaker
{
	[TestClass]
	public class RegisteredTypeEntitySourceMakerTests
	{
// ---- DATA FOR THESE TESTS ----------------------------------

		class ClassWithoutKey
		{
			public string LastName { get; set; }
		}
		class SubclassWithoutKey : ClassWithoutKey
		{
			public string FirstName { get; set; }
		}

		class ClassWithKey
		{
			public string Key { get; set; }
			public string LastName { get; set; }
		}

		class SubclassWithKey : ClassWithKey
		{
			public string FirstName { get; set; }
		}
		
		/// <summary>
		/// For IEntitySourceWithChildren implementations.
		/// They should be able to create EntitySources from the Children property.
		/// </summary>
		class ContainerWithKey : KeyedEntity
		{
			public ContainerWithKey(string key) : base(key)
			{

			}
			public string Name { get; set; }
			public List<ContainerWithKeyChild> Children { get { return _children; } }
			private List<ContainerWithKeyChild> _children = new List<ContainerWithKeyChild>();
		}
		class ContainerWithKeyChild : KeyedEntity
		{
			public ContainerWithKeyChild(string key) : base(key)
			{

			}
			public string Description { get; set; }
		}

		/// <summary>
		/// For IEntitySourceWithChildren implementations.
		/// They should be able to create EntitySources from the Children property.
		/// </summary>
		class KeyedContainerNoKeyChildren : KeyedEntity
		{
			public KeyedContainerNoKeyChildren(string key) : base(key)
			{

			}
			public string Name { get; set; }
			public List<ContainerChildWithoutKey> Children { get { return _children; } }
			private List<ContainerChildWithoutKey> _children = new List<ContainerChildWithoutKey>();
		}
		class ContainerChildWithoutKey
		{
			public string Description { get; set; }
		}

// --- TEST METHODS ----------------------------------------


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void IsRegisteredIsFalseWhenEmptyList()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			Assert.IsFalse(maker.IsRegistered(typeof(ClassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void IsRegisteredIsTrueWhenListHasIdenticalMatch()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(typeof(ClassWithoutKey)));
			Assert.IsTrue(maker.IsRegistered(typeof(ClassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void IsRegisteredIsTrueWhenListHasSubclassMatch()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(typeof(ClassWithoutKey)));
			Assert.IsTrue(maker.IsRegistered(typeof(SubclassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void IsRegisteredIsFalseWhenListHasNoMatch()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(typeof(SubclassWithoutKey)));
			Assert.IsFalse(maker.IsRegistered(typeof(ClassWithoutKey)));
		}
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SupportsTypeIsFalseWhenEmptyList()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			Assert.IsFalse(maker.SupportsType(typeof(ClassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SupportsTypeIsTrueWhenListHasIdenticalMatch()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(typeof(ClassWithoutKey)));
			Assert.IsTrue(maker.SupportsType(typeof(ClassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SupportsTypeIsTrueWhenListHasSubclassMatch()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(typeof(ClassWithoutKey)));
			Assert.IsTrue(maker.SupportsType(typeof(SubclassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void SupportsTypeIsFalseWhenListHasNoMatch()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(typeof(SubclassWithoutKey)));
			Assert.IsFalse(maker.SupportsType(typeof(ClassWithoutKey)));
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateUnregisteredError()
		{
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			try
			{
				maker.Create(typeof(ClassWithoutKey), new ClassWithoutKey(), new MockEntitySourceMakerFactory());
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
			Type entityType = typeof(ClassWithoutKey);
			object entity = Activator.CreateInstance(entityType);
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(entityType));
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySource));
			Assert.IsNotInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNull(entitySource.EntityDifferenceDetector);
			Assert.IsNull(entitySource.EntitySimilarityDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredSubclassWithoutKey()
		{
			Type entityType = typeof(SubclassWithoutKey);
			object entity = Activator.CreateInstance(entityType);
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			maker.Register(new EntityConfiguration(typeof(ClassWithoutKey)));
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySource));
			Assert.IsNotInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNull(entitySource.EntityDifferenceDetector);
			Assert.IsNull(entitySource.EntitySimilarityDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);
		}
		
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredClassWithKeyUsingPropertyNameForKeyRetrieval()
		{
			const string key = "key";
			Type entityType = typeof(ClassWithKey);
			ClassWithKey entity = new ClassWithKey()
			{
				Key = key
			};
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			EntityConfiguration configuration = new EntityConfiguration(entityType);
			configuration.CreateKeyRetrievalHandlerForProperty(nameof(ClassWithKey.Key));
			maker.Register(configuration);
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNull(entitySource.EntityDifferenceDetector);
			Assert.IsNull(entitySource.EntitySimilarityDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);
			Assert.AreEqual(key, entity.Key);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredSubclassWithKeyUsingPropertyNameForKeyRetrieval()
		{
			const string key = "key";
			Type entityType = typeof(SubclassWithKey);
			SubclassWithKey entity = new SubclassWithKey()
			{
				Key = key
			};
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			EntityConfiguration configuration = new EntityConfiguration(typeof(ClassWithKey));
			configuration.CreateKeyRetrievalHandlerForProperty(nameof(ClassWithKey.Key));
			maker.Register(configuration);
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNull(entitySource.EntityDifferenceDetector);
			Assert.IsNull(entitySource.EntitySimilarityDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);
			Assert.AreEqual(key, entity.Key);
		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void CreateRegisteredClassWithKeyUsingFunctionForKeyRetrieval()
		{
			const string key = "key";
			Type entityType = typeof(ClassWithKey);
			ClassWithKey entity = new ClassWithKey()
			{
				Key = key
			};
			RegisteredTypeEntitySourceMaker maker = new RegisteredTypeEntitySourceMaker();
			EntityConfiguration configuration = new EntityConfiguration(entityType);
			configuration.KeyRetrievalHandler = (e) => ((ClassWithKey)e).Key;
			maker.Register(configuration);
			IEntitySource entitySource = maker.Create(entityType, entity, new MockEntitySourceMakerFactory());
			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, typeof(IIdentityEntitySource));
			Assert.AreSame(entity, entitySource.Entity);
			Assert.IsNull(entitySource.EntityDifferenceDetector);
			Assert.IsNull(entitySource.EntitySimilarityDetector);
			Assert.AreEqual(entityType.Name, entitySource.EntityName);
			Assert.AreEqual(key, entity.Key);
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

			ChildSupportingRegisteredTypeEntitySourceMaker maker = new ChildSupportingRegisteredTypeEntitySourceMaker();
			EntityConfiguration configuration = new EntityConfiguration(entityType);
			configuration.KeyRetrievalHandler = (e) => ((ContainerWithKey)e).Key.ToString();
			configuration.EnumerateChildEntitiesHandler = (c, e, f) => ((ContainerWithKey)e).Children;
			BaseRegisteredTypeEntitySourceMaker.AttachChildrenEntitySourceMakerHandler(configuration);
			maker.Register(configuration);

			maker.Register(new EntityConfiguration(typeof(ContainerWithKeyChild)));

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

			ChildSupportingRegisteredTypeEntitySourceMaker maker = new ChildSupportingRegisteredTypeEntitySourceMaker();
			EntityConfiguration configuration = new EntityConfiguration(entityType);
			configuration.KeyRetrievalHandler = (e) => ((KeyedContainerNoKeyChildren)e).Key.ToString();
			configuration.EnumerateChildEntitiesHandler = (c, e, f) => ((KeyedContainerNoKeyChildren)e).Children;
			BaseRegisteredTypeEntitySourceMaker.AttachChildrenEntitySourceMakerHandler(configuration);
			maker.Register(configuration);

			maker.Register(new EntityConfiguration(typeof(ContainerWithKeyChild)));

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

			ChildSupportingRegisteredTypeEntitySourceMaker maker = new ChildSupportingRegisteredTypeEntitySourceMaker();
			EntityConfiguration configuration = new EntityConfiguration(entityType);
			configuration.KeyRetrievalHandler = (e) => ((ContainerWithKey)e).Key.ToString();
			configuration.EnumerateChildEntitiesHandler = (c, e, f) => ((ContainerWithKey)e).Children;
			BaseRegisteredTypeEntitySourceMaker.AttachChildrenEntitySourceMakerHandler(configuration);
			maker.Register(configuration);

			EntityConfiguration configuration2 = new EntityConfiguration(typeof(ContainerWithKeyChild));
			configuration2.KeyRetrievalHandler = (e) => ((ContainerWithKeyChild)e).Key.ToString();
			maker.Register(configuration2);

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

	}
}
