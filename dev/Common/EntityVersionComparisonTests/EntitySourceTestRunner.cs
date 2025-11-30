using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.Factories;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	/// <summary>
	/// Tests many facits of creating and consuming an EntitySource.
	/// </summary>
	public class EntitySourceTestRunner
	{
		public EntitySourceTestRunner(IEntitySourceMakerFactory factory)
		{
			if (factory == null)
				throw new ArgumentNullException();
			Factory = factory;
		}
		protected IEntitySourceMakerFactory Factory { get; private set; }

		/// <summary>
		/// Creates the EntitySource instance and checks most of its characteristics.
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="key">If supplied, EntitySource must implement
		/// IIdentityEntitySource and this must match its key.</param>
		/// <param name="expectedEntitySourceMakerType">
		/// When null, it uses typeof(AttributeSuppliedEntitySourceMaker).</param>
		/// <param name="expectedEntitySourceType">
		/// When null, it uses typeof(EntitySource) or typeof(IdentityEntitySource)
		/// for when there is a key.</param>
		/// <param name="expectedEntitySourceWithChildren">
		/// When true, EntitySource class implements IEntitySourceWithChildren.</param>
		/// <param name="expectedEntityName">If null, it uses the Entity Type's name.</param>
		/// <returns>Returns the IEntitySource for further tests.</returns>
		public IEntitySource CreateEntitySource(object entity, 
			string key = null,
			Type expectedEntitySourceMakerType = null,
			Type expectedEntitySourceType = null, 
			bool expectedEntitySourceWithChildren = false,
			string expectedEntityName = null)
		{
			Type entityType = entity.GetType();
			if (expectedEntitySourceMakerType == null)
				expectedEntitySourceMakerType = typeof(AttributeSuppliedEntitySourceMaker);

			if (expectedEntitySourceType == null)
				if (expectedEntitySourceWithChildren)
					expectedEntitySourceType = key == null ? typeof(EntitySourceWithChildren) : typeof(IdentityEntitySourceWithChildren);
				else
					expectedEntitySourceType = key == null ? typeof(EntitySource) : typeof(IdentityEntitySource);

			if (expectedEntityName == null)
				expectedEntityName = entityType.Name;

			IEntitySourceMaker maker = Factory.Create(entityType);
			Assert.IsNotNull(maker);
			Assert.AreEqual(expectedEntitySourceMakerType, maker.GetType());
			Assert.IsTrue(maker.SupportsType(entityType));

			IEntitySource entitySource = maker.Create(entityType, entity, Factory);
			TestEntitySource(entity, entitySource, key, expectedEntitySourceType, expectedEntitySourceWithChildren, expectedEntityName);

			return entitySource;
		}

		/// <summary>
		/// Creates the EntitySource instance and checks most of its characteristics.
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="entitySource"></param>
		/// <param name="key">If supplied, EntitySource must implement
		/// IIdentityEntitySource and this must match its key.</param>
		/// <param name="expectedEntitySourceType">
		/// When null, it uses typeof(EntitySource) or typeof(IdentityEntitySource)
		/// for when there is a key.</param>
		/// <param name="expectedEntitySourceWithChildren">
		/// When true, EntitySource class implements IEntitySourceWithChildren.</param>
		/// <param name="expectedEntityName">If null, it uses the Entity Type's name.</param>
		public void TestEntitySource(object entity, IEntitySource entitySource,
			string key = null,
			Type expectedEntitySourceType = null, 
			bool expectedEntitySourceWithChildren = false,
			string expectedEntityName = null)
		{
			Type entityType = entity.GetType();

			if (expectedEntitySourceType == null)
				if (expectedEntitySourceWithChildren)
					expectedEntitySourceType = key == null ? typeof(EntitySourceWithChildren) : typeof(IdentityEntitySourceWithChildren);
				else
					expectedEntitySourceType = key == null ? typeof(EntitySource) : typeof(IdentityEntitySource);

			if (expectedEntityName == null)
				expectedEntityName = entityType.Name;

			Assert.IsNotNull(entitySource);
			Assert.IsInstanceOfType(entitySource, expectedEntitySourceType);
			if (expectedEntitySourceWithChildren)
				Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			else
				Assert.IsNotInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			Assert.AreEqual(expectedEntityName, entitySource.EntityName);
			Assert.AreSame(entity, entitySource.Entity);

			if (key != null)
			{
				Assert.IsInstanceOfType(entitySource, typeof(IIdentityEntitySource));
				IIdentityEntitySource identityEntitySource = (IIdentityEntitySource)entitySource;
				Assert.AreEqual(key, identityEntitySource.Key);
			}
			else
				Assert.IsNotInstanceOfType(entitySource, typeof(IIdentityEntitySource));

		}


		/// <summary>
		/// Checks the EntityDifferenceDetector property on EntitySource.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="expectedEntityDifferenceDetector"></param>
		/// <param name="expectedPropertiesFound"></param>
		/// <returns></returns>
		public IEntityDifferenceDetector TestEntityDifferenceDetector(IEntitySource entitySource,
			Type expectedEntityDifferenceDetector, int expectedPropertiesFound)
		{
			if (expectedEntityDifferenceDetector == null)
				Assert.IsNull(entitySource.EntityDifferenceDetector);
			else
			{
				Assert.IsNotNull(entitySource.EntityDifferenceDetector);
				Assert.AreEqual(expectedEntityDifferenceDetector, 
					entitySource.EntityDifferenceDetector.GetType());
				Assert.AreEqual(expectedPropertiesFound, entitySource.EntityDifferenceDetector.Properties.Count);
			}
			return entitySource.EntityDifferenceDetector;
		}


		/// <summary>
		/// Checks for a property match in the EntityDifferenceDetector.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="expectedPropertyName"></param>
		/// <param name="expectedValue"></param>
		/// <param name="expectedDifferenceDetectorType"></param>
		/// <returns></returns>
		public IPropertyDifferenceSource TestPropertyDifferenceSource(
			IEntitySource entitySource,
			string expectedPropertyName,
			object expectedValue,
			Type expectedDifferenceDetectorType)
		{
			IPropertyDifferenceSource source = entitySource.EntityDifferenceDetector.Properties.FirstOrDefault(
				x => x.GetName() == expectedPropertyName);
			Assert.IsNotNull(source);
			Assert.AreEqual(expectedValue, source.GetValue(entitySource.Entity));
			if (expectedDifferenceDetectorType == null)
				Assert.IsNull(source.DifferenceDetector);
			else
			{
				Assert.IsNotNull(source.DifferenceDetector);
				Assert.AreEqual(expectedDifferenceDetectorType, source.DifferenceDetector.GetType());
			}
			return source;
		}


		/// <summary>
		/// Runs the EntityDifferencesAlgorithm and confirms the number
		/// of results. Returns the list of results for other tests. 
		/// </summary>
		/// <param name="original"></param>
		/// <param name="revision"></param>
		/// <param name="includeNoChange"></param>
		/// <param name="expectedDifferenceResultCount"></param>
		/// <returns></returns>
		public List<IDifferenceResult> RunDifferences(IEntitySource original,
			IEntitySource revision, bool includeNoChange,
			int expectedDifferenceResultCount)
		{
			EntityDifferencesAlgorithm algorithm = new EntityDifferencesAlgorithm();
			algorithm.IncludeNoChangeInProperties = includeNoChange;
			List<IDifferenceResult> diffResults = algorithm.Differences(
				original, revision, Factory);
			Assert.AreEqual(expectedDifferenceResultCount, diffResults.Count);

			return diffResults;
		}

		/// <summary>
		/// Determines if the desired property is present in the results list.
		/// </summary>
		/// <typeparam name="T"></typeparam>
		/// <typeparam name="T1"></typeparam>
		/// <param name="results"></param>
		/// <param name="resultsIndex"></param>
		/// <param name="expectedPropertyName"></param>
		/// <param name="expectedDifferenceCount"></param>
		/// <returns></returns>
		public IPropertyDifferenceResult FindPropertyDifferenceResult(
			List<IDifferenceResult> results, 
			string expectedPropertyName, int expectedDifferenceCount)
		{
			IPropertyDifferenceResult diffResult = (IPropertyDifferenceResult)results.First(
				x => (x is IPropertyDifferenceResult) && ((IPropertyDifferenceResult)x).Property == expectedPropertyName);
			Assert.AreEqual(expectedPropertyName, diffResult.Property);
			Assert.AreEqual(expectedDifferenceCount, diffResult.Differences.Count);
			return diffResult;
		}

		/// <summary>
		/// Looks at the Differences list of the PropertyDifferenceResult for issues.
		/// </summary>
		/// <param name="propertyDifferenceResult"></param>
		/// <param name="indexIntoDifferences"></param>
		/// <param name="expectedDifferenceResultType"></param>
		/// <param name="originalValue"></param>
		/// <param name="revisionValue"></param>
		/// <param name="differenceType"></param>
		/// <returns></returns>
		public IPropertyDifferenceResult CheckPropertyDifferenceResultChild(
			IPropertyDifferenceResult propertyDifferenceResult,
			int indexIntoDifferences,
			Type expectedDifferenceResultType,
			object originalValue, object revisionValue, DifferenceType differenceType, Func<object, object, bool> equalityComparer = null)
		{
			Assert.IsTrue(indexIntoDifferences < propertyDifferenceResult.Differences.Count);
			IDifferenceResult childResult = propertyDifferenceResult.Differences[indexIntoDifferences];
			Assert.AreEqual(expectedDifferenceResultType, childResult.GetType());
			Assert.IsInstanceOfType(childResult, typeof(IDifferenceTypeDifferenceResult));
			Assert.AreEqual(differenceType, ((IDifferenceTypeDifferenceResult)childResult).DifferenceType);
			Assert.IsInstanceOfType(childResult, typeof(IValueHoldingDifferenceResult));
			if (equalityComparer == null)
			{
				Assert.AreEqual(originalValue, ((IValueHoldingDifferenceResult)childResult).GetOriginal());
				Assert.AreEqual(revisionValue, ((IValueHoldingDifferenceResult)childResult).GetRevision());
			}
			else
			{
				Assert.IsTrue(equalityComparer(originalValue, ((IValueHoldingDifferenceResult)childResult).GetOriginal()));
				Assert.IsTrue(equalityComparer(revisionValue, ((IValueHoldingDifferenceResult)childResult).GetRevision()));
			}
			return propertyDifferenceResult;
		}

		/// <summary>
		/// Checks the EntitySimilarityDetector property on EntitySource.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="expectedEntitySimilarityDetector"></param>
		/// <param name="expectedPropertiesFound"></param>
		/// <returns></returns>
		public IEntitySimilarityDetector TestEntitySimilarityDetector(IEntitySource entitySource,
			Type expectedEntitySimilarityDetector, int expectedPropertiesFound)
		{
			if (expectedEntitySimilarityDetector == null)
				Assert.IsNull(entitySource.EntitySimilarityDetector);
			else
			{
				Assert.IsNotNull(entitySource.EntitySimilarityDetector);
				Assert.AreEqual(expectedEntitySimilarityDetector, 
					entitySource.EntitySimilarityDetector.GetType());
				Assert.AreEqual(expectedPropertiesFound, entitySource.EntitySimilarityDetector.Properties.Count);
			}
			return entitySource.EntitySimilarityDetector;
		}


		/// <summary>
		/// Checks for a property match in the EntitySimilarityDetector.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="expectedPropertyName"></param>
		/// <param name="expectedValue"></param>
		/// <param name="expectedSimilarityDetectorType"></param>
		/// <returns></returns>
		public IPropertySimilaritySource TestPropertySimilaritySource(
			IEntitySource entitySource,
			string expectedPropertyName,
			object expectedValue,
			Type expectedSimilarityDetectorType)
		{
			IPropertySimilaritySource source = entitySource.EntitySimilarityDetector.Properties.FirstOrDefault(
				x => x.GetName() == expectedPropertyName);
			Assert.IsNotNull(source);
			Assert.AreEqual(expectedValue, source.GetValue(entitySource.Entity));
			if (expectedSimilarityDetectorType == null)
				Assert.IsNull(source.SimilarityDetector);
			else
			{
				Assert.IsNotNull(source.SimilarityDetector);
				Assert.AreEqual(expectedSimilarityDetectorType, source.SimilarityDetector.GetType());
			}
			return source;
		}

		public void TestPropertySimilarityRating(IEntitySource original,
			IEntitySource revision, string propertyName, int expectedRating)
		{
			IPropertySimilaritySource originalSource = original.EntitySimilarityDetector.Properties.FirstOrDefault(
				x => x.GetName() == propertyName);
			Assert.IsNotNull(originalSource);
			IPropertySimilaritySource revisionSource = revision.EntitySimilarityDetector.Properties.FirstOrDefault(
				x => x.GetName() == propertyName);
			Assert.IsNotNull(revisionSource);
			Assert.IsNotNull(originalSource.SimilarityDetector);
			Assert.AreEqual(expectedRating, originalSource.SimilarityDetector.SimilarityRating(
				originalSource.GetValue(original.Entity),
				revisionSource.GetValue(revision.Entity), 
				Factory));
		}

		public void TestEntitySimilarityRating(IEntitySource original,
			IEntitySource revision, int expectedRating)
		{
			EntitySimilarityAlgorithm algorithm = new EntitySimilarityAlgorithm();

			int rating = algorithm.SimilarityRating(original, revision, Factory);
			Assert.AreEqual(expectedRating, rating);
		}

		/// <summary>
		/// Confirms the entity source supports children and returns the children.
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="entitySource"></param>
		/// <param name="expectedChildren"></param>
		/// <returns></returns>
		public IList<IEntitySource> TestForChildren(object entity, IEntitySource entitySource,
			int expectedChildren)
		{
			Assert.IsInstanceOfType(entitySource, typeof(IEntitySourceWithChildren));
			Assert.AreSame(entity, entitySource.Entity);
			IEntitySourceWithChildren entitySourceWithChildren = (IEntitySourceWithChildren)entitySource;
			IList<IEntitySource> children = entitySourceWithChildren.ChildrenEntitySources;
			Assert.IsNotNull(children);
			Assert.AreEqual(expectedChildren, children.Count);
			return children;
		}

		/// <summary>
		/// After getting a list of child EntitySources, use this to compare the original
		/// list of entities to those EntitySources.
		/// </summary>
		/// <param name="entities"></param>
		/// <param name="childrenOfEntitySource"></param>
		/// <param name="childListIndex"></param>
		/// <param name="expectedKey">When not null, it must be an IIdentityEntitySource
		/// and this key will be checked.</param>
		/// <returns></returns>
		public IEntitySource TestChild(IList<object> entities, IList<IEntitySource> childrenOfEntitySource,
			int childListIndex, string expectedKey = null)
		{
			Assert.IsNotNull(childrenOfEntitySource);
			Assert.IsTrue(childListIndex <  entities.Count);
			Assert.IsTrue(childListIndex < childrenOfEntitySource.Count);
			object actualChildEntity = entities[childListIndex];
			IEntitySource childEntityAtIndex = childrenOfEntitySource[childListIndex];
			Assert.IsTrue(Object.ReferenceEquals(actualChildEntity, childEntityAtIndex.Entity) ||
				actualChildEntity.Equals(childEntityAtIndex.Entity));
			if (expectedKey != null)
			{
				Assert.IsInstanceOfType(childEntityAtIndex, typeof(IIdentityEntitySource));
				Assert.AreEqual(actualChildEntity.GetType().Name, ((IIdentityEntitySource)childrenOfEntitySource[childListIndex]).EntityName);
				Assert.AreEqual(expectedKey, ((IIdentityEntitySource)childrenOfEntitySource[childListIndex]).Key);
			}
			return childEntityAtIndex;
		}

	}
}
