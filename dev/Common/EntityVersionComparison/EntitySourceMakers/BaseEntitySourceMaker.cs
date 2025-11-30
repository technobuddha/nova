using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.Factories;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// Abstract implementation of IEntitySourceMaker
	/// </summary>
	abstract public class BaseEntitySourceMaker : IEntitySourceMaker, IDetectorFactoryProperties
	{
		/// <summary>
		/// Provides defaults IDifferenceDetectors for various types.
		/// </summary>
		/// <remarks>
		/// <para>It is prepopulated with types already defined in this project for values.
		/// If you want to support it, add and remove items to it in the
		/// constructor of your IEntitySourceMaker subclass.</para>
		/// </remarks>
		public DifferenceDetectorTypeMapFactory DifferenceDetectorTypeMapFactory
		{
			get
			{
				if (differenceDetectorTypeMapFactory == null)
					differenceDetectorTypeMapFactory = new DifferenceDetectorTypeMapFactory();
				return differenceDetectorTypeMapFactory;
			}
			set { differenceDetectorTypeMapFactory = value; }
		}
		protected DifferenceDetectorTypeMapFactory differenceDetectorTypeMapFactory;
		
		/// <summary>
		/// Provides defaults ISimilarityDetectors for various types.
		/// </summary>
		/// <remarks>
		/// <para>It is prepopulated with types already defined in this project for values.
		/// If you want to support it, add and remove items to it in the
		/// constructor of your IEntitySourceMaker subclass.</para>
		/// </remarks>
		public SimilarityDetectorTypeMapFactory SimilarityDetectorTypeMapFactory
		{
			get
			{
				if (similarityDetectorTypeMapFactory == null)
					similarityDetectorTypeMapFactory = new SimilarityDetectorTypeMapFactory();
				return similarityDetectorTypeMapFactory;
			}
			set { similarityDetectorTypeMapFactory = value; }
		}
		protected SimilarityDetectorTypeMapFactory similarityDetectorTypeMapFactory;

		/// <summary>
		/// Creates the EntitySource required for the Entity type.
		/// </summary>
		/// <param name="entityType">The entity type that needs this EntitySourceMaker.
		/// SupportsType must return true to use it here.</param>
		/// <param name="entity">The entity itself. It can be null.</param>
		/// <param name="factory">The factory to create EntitySourceMakers
		/// that will be used for creating child EntitySources of this entity.</param>
		/// <returns>An implementation of IEntitySource.</returns>
		public virtual IEntitySource Create(Type entityType, object entity, IEntitySourceMakerFactory factory)
		{
			if ((entity != null) && !entityType.IsAssignableFrom(entity.GetType()))
				throw new ArgumentException($"The entity instance has a type [{entity.GetType().Name}] that is not compatible with the entitytype [{entityType.Name}].");
			IEntityDifferenceDetector entityDifferenceDetector =
				GetEntityDifferenceDetector(entityType, entity);
			IEntitySimilarityDetector entitySimilarityDetector =
				GetEntitySimilarityDetector(entityType, entity);

			PopulateDetectorsWithProperties(entityType, entity, 
				entityDifferenceDetector, entitySimilarityDetector, factory);

			IEntitySource entitySource = null;
			string key = "";
			if (TryGetKey(entity, out key))
				entitySource = CreateIdentityEntitySource(
					entityType, key, entity, entityDifferenceDetector, entitySimilarityDetector, factory);
			else
				entitySource = CreateEntitySource(
					entityType, entity, entityDifferenceDetector, entitySimilarityDetector, factory);
			return entitySource;
		}

		/// <summary>
		/// Used by Create to create the instance of IIdentityEntitySource.
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="key"></param>
		/// <param name="entity"></param>
		/// <param name="entityDifferenceDetector"></param>
		/// <param name="entitySimilarityDetector"></param>
		/// <param name="factory">The factory to create EntitySourceMakers
		/// that will be used for creating child EntitySources of this entity.</param>
		/// <returns>This class returns IdentityEntitySource.</returns>
		protected virtual IIdentityEntitySource CreateIdentityEntitySource(
			Type entityType, string key, object entity, 
			IEntityDifferenceDetector entityDifferenceDetector,
			IEntitySimilarityDetector entitySimilarityDetector, 
			IEntitySourceMakerFactory factory)
		{
			return new IdentityEntitySource(entityType.Name, key, entity, entityDifferenceDetector, entitySimilarityDetector);
		}

		/// <summary>
		/// Used by Create to create the instance of IEntitySource.
		/// </summary>
		/// <returns>
		/// <param name="factory">The factory to create EntitySourceMakers
		/// that will be used for creating child EntitySources of this entity.</param>
		/// <para>This class returns EntitySource.</para>
		/// </returns>
		protected virtual IEntitySource CreateEntitySource(
			Type entityType,  object entity, 
			IEntityDifferenceDetector entityDifferenceDetector,
			IEntitySimilarityDetector entitySimilarityDetector, 
			IEntitySourceMakerFactory factory)
		{
			return new EntitySource(entityType.Name,  entity, entityDifferenceDetector, entitySimilarityDetector);
		}


		/// <summary>
		/// Adds Property Difference and/or Similarity Detectors to
		/// the Entity Difference and Similarity Detectors.
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="entity"></param>
		/// <param name="entityDifferenceDetector"></param>
		/// <param name="entitySimilarityDetector"></param>
		/// <param name="factory">The factory to create EntitySourceMakers
		/// that will be used for creating child EntitySources of this entity.</param>
		protected abstract void PopulateDetectorsWithProperties(
			Type entityType,
			object entity,
			IEntityDifferenceDetector entityDifferenceDetector,
			IEntitySimilarityDetector entitySimilarityDetector, 
			IEntitySourceMakerFactory factory);

		/// <summary>
		/// Determines if the type is supported by this maker.
		/// </summary>
		/// <param name="entityType">The type to check.</param>
		/// <returns>When true, the type is supported.</returns>
		abstract public bool SupportsType(Type entityType);

		/// <summary>
		/// Resolves the Key, if it exists, on the entity.
		/// </summary>
		/// <param name="entity">The entity that may contain the key.</param>
		/// <param name="key">The resulting key if the function returns true
		/// or null if it returns false.</param>
		/// <returns>The key found or not.</returns>
		abstract public bool TryGetKey(object entity, out string key);

		/// <summary>
		/// Gets the IEntityDifferenceDetector instance for the entity type,
		/// if supported.
		/// </summary>
		/// <param name="entityType">The entity type associated with this detector.</param>
		/// <param name="entity">The entity itself. It can be null.</param>
		/// <returns>IEntityDifferenceDetector instance or null if
		/// the entitytype does not have one.</returns>
		abstract protected IEntityDifferenceDetector GetEntityDifferenceDetector(Type entityType, object entity);

		/// <summary>
		/// Gets the IEntitySimilarityDetector instance for the entity type,
		/// if supported.
		/// </summary>
		/// <param name="entityType">The entity type associated with this detector.</param>
		/// <param name="entity">The entity itself. It can be null.</param>
		/// <returns>IEntitySimilarityDetector instance or null if
		/// the entitytype does not have one.</returns>
		abstract protected IEntitySimilarityDetector GetEntitySimilarityDetector(Type entityType, object entity);
#if false
		/// <summary>
		/// Attempts to return an EntityDifferenceDetector associated with the EntityType.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>The EntityDifferenceDetector instance or null if entitytype is not found.</returns>
		public virtual IEntityDifferenceDetector ResolveEntityDifferenceDetector(Type entityType)
		{
			return DifferenceDetectorTypeMapFactory.Create(entityType, false) as IEntityDifferenceDetector;
		}

		/// <summary>
		/// Attempts to return an EntitySimilarityDetector associated with the EntityType.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>The EntitySimilarityDetector instance or null if entitytype is not found.</returns>
		public virtual IEntitySimilarityDetector ResolveEntitySimilarityDetector(Type entityType)
		{
			return SimilarityDetectorTypeMapFactory.Create(entityType, false) as IEntitySimilarityDetector;
		}
#endif

	}
}
