using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System.Reflection;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System.Collections;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	public interface IEntityConfigurationMaker
	{
		/// <summary>
		/// Registers an EntityType's configuration, replacing an existing one if needed.
		/// </summary>
		void Register(EntityConfiguration configuration);

		/// <summary>
		/// This class returns true if the entity type has been registered.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		bool IsRegistered(Type entityType);

		/// <summary>
		/// Returns the EntityConfiguration instance for the entity type
		/// or null if not supported. Matches the type if identical or
		/// is a subclass of the type.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		EntityConfiguration GetConfiguration(Type entityType);

	}
	/// <summary>
	/// Abstract class that implements IEntitySourceMaker to support multiple entity types.
	/// They must be registered with the Register method to be supported.
	/// </summary>
	abstract public class BaseRegisteredTypeEntitySourceMaker : BaseEntitySourceMaker, IEntityConfigurationMaker
	{

		/// <summary>
		/// Items in this list will be matched if their type is identical
		/// or is a subclass of the type.
		/// </summary>
		/// <remarks>
		/// <para>When matching, it always prefers identical matches.
		/// If there are none, the first found that is a subclass is used.</para>
		/// </remarks>
		protected List<EntityConfiguration> EntityConfigurations
		{
			get
			{
				if (_entityConfigurations == null)
					_entityConfigurations = new List<EntityConfiguration>();
				return _entityConfigurations;
			}
		}
		private List<EntityConfiguration> _entityConfigurations;

		/// <summary>
		/// Registers an EntityType's configuration, replacing an existing one if needed.
		/// </summary>
		public virtual void Register(EntityConfiguration configuration)
		{
			foreach (var existing in EntityConfigurations)
			{
				if (configuration.EntityType == existing.EntityType)
				{
					EntityConfigurations.Remove(existing);
					break;
				}
			}
			EntityConfigurations.Add(configuration);
		}

		/// <summary>
		/// Establishes the ChildrenEntitySourceMakerHandler if the configuration
		/// already has EnumerateChildEntitiesHandler setup.
		/// </summary>
		/// <remarks>
		/// <para>It gets the child entities from EnumerateChildEntitiesHandler,
		/// then uses the factory to create EntitySources.</para>
		/// </remarks>
		/// <param name="configuration"></param>
		public static void AttachChildrenEntitySourceMakerHandler(EntityConfiguration configuration)
		{
			if (configuration.EnumerateChildEntitiesHandler != null)
			{
				configuration.ChildrenEntitySourceMakerHandler = GetChildren;
			}
		}

		/// <summary>
		/// Yieldable implementation that gets each child entity as an EntitySource.
		/// </summary>
		/// <param name="configuration"></param>
		/// <param name="entity"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		private static IEnumerable<IEntitySource> GetChildren(
			EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory)
		{
			IEnumerable children = configuration.EnumerateChildEntitiesHandler(configuration, entity, factory);
			if (children != null)
			{
				List<IEntitySource> childrenEntitySources = new List<IEntitySource>();
				foreach (object child in children)
				{
					if (child != null)
					{
						Type childEntityType = child.GetType();
						IEntitySource childEntitySource = factory.CreateEntitySource(childEntityType, child, false);
						yield return childEntitySource;
					}
				}
			}
		}
		
		/// <summary>
		/// This class returns true if the entity type has been registered.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		public bool IsRegistered(Type entityType)
		{
			return GetConfiguration(entityType) != null;
		}

		public override IEntitySource Create(Type entityType, object entity, IEntitySourceMakerFactory factory)
		{
			if (!IsRegistered(entityType))
				throw UnregisteredEntityError(entityType);
			IEntitySource entitySource = base.Create(entityType, entity, factory);
			if (entitySource is IEntitySourceWithChildren)
			{
				PopulateWithChildren((IEntitySourceWithChildren)entitySource,
					entityType, entity, factory);
			}
			return entitySource;
		}

		protected virtual void PopulateWithChildren(IEntitySourceWithChildren entitySource,
			Type entityType, object entity, IEntitySourceMakerFactory factory)
		{
			EntityConfiguration configuration = GetConfiguration(entityType);
			if (configuration.ChildrenEntitySourceMakerHandler != null)
			{
				foreach (var item in configuration.ChildrenEntitySourceMakerHandler(configuration, entity, factory))
					entitySource.ChildrenEntitySources.Add(item);
			}

		}

		/// <summary>
		/// Returns the EntityConfiguration instance for the entity type
		/// or null if not supported. Matches the type if identical or
		/// is a subclass of the type.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		public virtual EntityConfiguration GetConfiguration(Type entityType)
		{
			EntityConfiguration isAssignableFrom = null;
			foreach (EntityConfiguration configuration in EntityConfigurations)
			{
				if (configuration.EntityType == entityType)
					return configuration;
				if ((isAssignableFrom == null) && 
					(configuration.EntityType.IsAssignableFrom(entityType)))
					isAssignableFrom = configuration;
			}
			return isAssignableFrom;
		}

		/// <summary>
		/// Utility to create an instance of EntityConfiguration.
		/// </summary>
		/// <remarks>
		/// <para>Subclass to supply an alternative class.</para>
		/// </remarks>
		/// <param name="entityType"></param>
		/// <returns></returns>
		protected virtual EntityConfiguration CreateEntityConfiguration(Type entityType)
		{
			return new EntityConfiguration(entityType);
		}
		/// <summary>
		/// Standard exception for requesting entity types that are not registered.
		/// </summary>
		/// <param name="entityType"></param>
		protected Exception UnregisteredEntityError(Type entityType)
		{
			return new ArgumentException($"Entity type [{entityType.Name}] is not registered.");
		}
		/// <summary>
		/// Standard exception for requesting entity types that are not registered.
		/// </summary>
		/// <param name="entity">The entity whose type will be used.</param>
		protected Exception UnregisteredEntityError(object entity)
		{
			return UnregisteredEntityError(entity.GetType());
		}

		/// <summary>
		/// Utility to get the Key from EntityConfiguration.
		/// </summary>
		/// <param name="entity"></param>
		/// <returns>Key or null if not supported on the entity.</returns>
		/// <exception cref="ArgumentException">EntityType is not registered.</exception>
		protected string GetKey(object entity)
		{
			EntityConfiguration configuration = GetConfiguration(entity.GetType());
			if (configuration != null)
			{
				if (configuration.KeyRetrievalHandler != null)
					return configuration.KeyRetrievalHandler(entity);
				return null;
			}
			throw UnregisteredEntityError(entity);

		}

		/// <summary>
		/// Utility to get the DifferenceDetector
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>Returns the Difference Detector or null if the type does not support one.</returns>
		/// <exception cref="ArgumentException">EntityType is not registered.</exception>
		protected IEntityDifferenceDetector GetEntityDifferenceDetector(Type entityType)
		{
			EntityConfiguration configuration = GetConfiguration(entityType);
			if (configuration != null)
			{
				return configuration.DifferenceDetector;
			}
			throw UnregisteredEntityError(entityType);
		}

		/// <summary>
		/// Utility to get the SimilarityDetector
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>Returns the Similarity Detector or null if the type does not support one.</returns>
		/// <exception cref="ArgumentException">EntityType is not registered.</exception>
		protected IEntitySimilarityDetector GetEntitySimilarityDetector(Type entityType)
		{
			EntityConfiguration configuration = GetConfiguration(entityType);
			if (configuration != null)
			{
				return configuration.SimilarityDetector;
			}
			throw UnregisteredEntityError(entityType);
		}

	}
}
