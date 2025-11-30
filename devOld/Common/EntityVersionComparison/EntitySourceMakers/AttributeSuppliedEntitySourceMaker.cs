using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using System.Reflection;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System.ComponentModel.DataAnnotations;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// An entity Source Maker that uses DifferenceDetectorAttributes
	/// and SimilarityDetectorAttributes on the properties to populate the attribute property list.
	/// It determines the property with the key by finding the KeyAttribute
	/// on the property.
	/// </summary>
	/// <remarks>
	/// <para>It uses RegisteredTypeEntitySourceMaker to store
	/// supported entity types. You can add or override entity types it found
	/// in attributes by calling Register.</para>
	/// <para>To setup your classes:</para>
	/// <para>Assign DifferenceDetectorAttribute and/or SimilarityDetectorAttribute
	/// to the entity that is supported and any properties that will contribute
	/// to the difference or similarity check. The properties don't need
	/// to always have both attributes.</para>
	/// <para>If the entity supports a Key, assign the 
	/// System.ComponentModule.DataAnnotations.KeyAttribute to the property
	/// that contains the key.</para>
	/// </remarks>
	public class AttributeSuppliedEntitySourceMaker : BaseRegisteredTypeEntitySourceMaker
	{

		/// <summary>
		/// If configuration specifies using children, it returns
		/// EntitySourceWithChildren. Otherwise, it returns EntitySource.
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="entity"></param>
		/// <param name="entityDifferenceDetector"></param>
		/// <param name="entitySimilarityDetector"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected override IEntitySource CreateEntitySource(Type entityType, object entity, 
			IEntityDifferenceDetector entityDifferenceDetector, 
			IEntitySimilarityDetector entitySimilarityDetector, IEntitySourceMakerFactory factory)
		{
			EntityConfiguration configuration = GetConfiguration(entityType);
			if ((configuration.ChildrenEntitySourceMakerHandler != null) ||
				 (configuration.EnumerateChildEntitiesHandler != null))
				return new EntitySourceWithChildren(entityType.Name, entity, 
					entityDifferenceDetector, entitySimilarityDetector);
			return base.CreateEntitySource(entityType, entity, entityDifferenceDetector, entitySimilarityDetector, factory);
		}

		/// <summary>
		/// If configuration specifies using children, it returns
		/// IdentityEntitySourceWithChildren. Otherwise, it returns IdentityEntitySource.
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="key"></param>
		/// <param name="entity"></param>
		/// <param name="entityDifferenceDetector"></param>
		/// <param name="entitySimilarityDetector"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected override IIdentityEntitySource CreateIdentityEntitySource(Type entityType, string key, object entity, 
			IEntityDifferenceDetector entityDifferenceDetector, 
			IEntitySimilarityDetector entitySimilarityDetector, 
			IEntitySourceMakerFactory factory)
		{
			EntityConfiguration configuration = GetConfiguration(entityType);
			if ((configuration.ChildrenEntitySourceMakerHandler != null) ||
				 (configuration.EnumerateChildEntitiesHandler != null))
				return new IdentityEntitySourceWithChildren(entityType.Name, key, entity, 
					entityDifferenceDetector, entitySimilarityDetector);
			return base.CreateIdentityEntitySource(entityType, key, entity, entityDifferenceDetector, entitySimilarityDetector, factory);
		}


		/// <summary>
		/// If a property has a ChildrenForDifferenceTreeAttribute, 
		/// the configuration.EnumerateChildEntitiesHandler is setup to use it.
		/// </summary>
		/// <param name="configuration"></param>
		protected virtual EnumerateChildEntitiesHandler ApplyChildrenForDifferenceTreeAttribute(EntityConfiguration configuration)
		{
			if (configuration.EnumerateChildEntitiesHandler == null)
			{
				PropertyInfo[] propertyInfos = configuration.EntityType.GetProperties(BindingFlags.Instance | BindingFlags.Public);
				foreach (PropertyInfo pi in propertyInfos)
				{
					// NOVA-2183 - USE THE 4.0 VERSION
					//ChildrenForDifferenceTreeAttribute attr = pi.GetCustomAttribute<ChildrenForDifferenceTreeAttribute>(true);
					ChildrenForDifferenceTreeAttribute attr = 
						pi.GetCustomAttributes(typeof(ChildrenForDifferenceTreeAttribute), true).FirstOrDefault() as ChildrenForDifferenceTreeAttribute;
					if (attr != null)
					{
						return EntityConfiguration.CreateEnumerateChildEntitiesHandlerForOneProperty(
							configuration.EntityType, pi);
					}
				}
			}
			return configuration.EnumerateChildEntitiesHandler;

		}

		/// <summary>
		/// Any type requested is added. This prevents registering the type multiple times.
		/// </summary>
		private List<Type> _checkedTypes = new List<Type>();

		/// <summary>
		/// Determines if the type has yet to be checked.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		protected bool IsNewType(Type entityType)
		{
			if (_checkedTypes.FirstOrDefault(x => x == entityType) == null)
			{
				_checkedTypes.Add(entityType);
				return true;
			}
			return false;
		}

		/// <summary>
		/// Creates and registers EntityConfigurations automatically for EntityTypes
		/// that are not registered but have the necessary Attributes.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		public override EntityConfiguration GetConfiguration(Type entityType)
		{
			if (IsNewType(entityType))
			{
				EntityConfiguration configuration = CreateEntityConfigurationIfSupported(entityType);
				if (configuration != null)
					Register(configuration);
				return configuration;
			}
			return base.GetConfiguration(entityType);
		}

		/// <summary>
		/// If the entity type has a DifferenceDetectorAttribute
		/// of SimilarityDetectorAttribute, it is supported by this class.
		/// This creates a EntityConfiguration from those attributes.
		/// If no DetectorAttribute is found, it returns null.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		protected virtual EntityConfiguration CreateEntityConfigurationIfSupported(Type entityType)
		{
			IEntityDifferenceDetector entityDifferenceDetector = GetEntityDifferenceDetectorFromAttribute(entityType);
			IEntitySimilarityDetector entitySimilarityDetector = GetEntitySimilarityDetectorFromAttribute(entityType);

			if ((entityDifferenceDetector != null) || (entitySimilarityDetector != null))
			{
				EntityConfiguration configuration = CreateEntityConfiguration(entityType);
				configuration.DifferenceDetector = entityDifferenceDetector;
				configuration.SimilarityDetector = entitySimilarityDetector;
				configuration.KeyRetrievalHandler = GetKeyRetrievalHandlerFromAttribute(entityType);
				configuration.EnumerateChildEntitiesHandler = ApplyChildrenForDifferenceTreeAttribute(configuration);
				AttachChildrenEntitySourceMakerHandler(configuration);

				return configuration;
			}
			return null;
		}


		/// <summary>
		/// If the DifferenceDetectorAttribute is supplied without a Type,
		/// a default is attempted to be found in the DifferenceDetectorTypeMapFactory.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		protected virtual IEntityDifferenceDetector GetEntityDifferenceDetectorFromAttribute(Type entityType)
		{
			// NOVA-2183 - USE THE 4.0 VERSION
			//DifferenceDetectorAttribute ddAttr = entityType.GetCustomAttribute<DifferenceDetectorAttribute>(true);
			DifferenceDetectorAttribute ddAttr = 
				entityType.GetCustomAttributes(typeof(DifferenceDetectorAttribute), true).FirstOrDefault() as DifferenceDetectorAttribute;
			if (ddAttr != null)
			{
				IDifferenceDetector differenceDetector = 
					ddAttr.GetDifferenceDetector(entityType, this.DifferenceDetectorTypeMapFactory);
				if (differenceDetector is IEntityDifferenceDetector)
				{
					if ((differenceDetector.GetType() != typeof(EntityDifferenceDetector)) &&
						!this.DifferenceDetectorTypeMapFactory.IsMapped(entityType))
						this.DifferenceDetectorTypeMapFactory.Map(entityType, differenceDetector.GetType(), true);

					return (IEntityDifferenceDetector)differenceDetector;
				}				

				throw new ArgumentException("DifferenceDetectorAttribute on a class must return a type that implements IEntityDifferenceDetector.");
			}
			else
				return null;
		}

		/// <summary>
		/// If the SimilarityDetectorAttribute is supplied without a Type,
		/// a default is attempted to be found in the SimilarityDetectorTypeMapFactory.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		protected virtual IEntitySimilarityDetector GetEntitySimilarityDetectorFromAttribute(Type entityType)
		{
			// NOVA-2183 - USE THE 4.0 VERSION
			//SimilarityDetectorAttribute ddAttr = entityType.GetCustomAttribute<SimilarityDetectorAttribute>(true);
			SimilarityDetectorAttribute ddAttr = entityType.GetCustomAttributes(typeof(SimilarityDetectorAttribute), true).FirstOrDefault() as SimilarityDetectorAttribute;
			if (ddAttr != null)
			{
				ISimilarityDetector similarityDetector = 
					ddAttr.GetSimilarityDetector(entityType, SimilarityDetectorTypeMapFactory /*, entityType.Name */);
				if (similarityDetector is IEntitySimilarityDetector)
				{
					if ((similarityDetector.GetType() != typeof(EntitySimilarityDetector)) &&
						!this.SimilarityDetectorTypeMapFactory.IsMapped(entityType))
						this.SimilarityDetectorTypeMapFactory.Map(entityType, similarityDetector.GetType(), true);
				return (IEntitySimilarityDetector)similarityDetector;
				}
				throw new ArgumentException("SimilarityDetectorAttribute on a class must return a type that implements IEntitySimilarityDetector.");
			}
			return null;
		}

		/// <summary>
		/// Returns a KeyRetrievalHandler found from the KeyAttribute.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>The handler or null if the key is not supported.</returns>
		protected virtual KeyRetrievalHandler GetKeyRetrievalHandlerFromAttribute(Type entityType)
		{
			PropertyInfo[] propertyInfos = entityType.GetProperties(BindingFlags.Instance | BindingFlags.Public);
			foreach (PropertyInfo pi in propertyInfos)
			{
				// NOVA-2183 - USE THE 4.0 VERSION
				//KeyAttribute keyAttr = pi.GetCustomAttribute<KeyAttribute>(true);
				KeyAttribute keyAttr = pi.GetCustomAttributes(typeof(KeyAttribute), true).FirstOrDefault() as KeyAttribute;
				if (keyAttr != null)
				{
					return new KeyRetrievalHandler((entity) =>
					{
						// NOVA-2183 - USE THE 4.0 VERSION
						//var val = pi.GetValue(entity);
						var val = pi.GetValue(entity, null);
						return val != null ? val.ToString() : null;
					});
				}
			}
			return null;
		}

		protected override void PopulateDetectorsWithProperties(
			Type entityType, object entity,
			IEntityDifferenceDetector entityDifferenceDetector, 
			IEntitySimilarityDetector entitySimilarityDetector, 
			IEntitySourceMakerFactory factory)
		{
			if (entityDifferenceDetector != null)
				PopulateDifferenceDetectorWithProperties(entityType, entity, entityDifferenceDetector);
			if (entitySimilarityDetector != null)
				PopulateSimilarityDetectorWithProperties(entityType, entity, entitySimilarityDetector);
		}

		/// <summary>
		/// Creates PropertyDifferenceDetectors for properties that have DifferenceDetectorAttributes.
		/// </summary>
		/// <remarks>
		/// <para>If you want to vary the list of properties that are evaluated
		/// based on a value in the entity, do that in the EntityDifferenceDetector
		/// by overriding its IncludeProperty method.</para>
		/// </remarks>
		/// <param name="entityDifferenceDetector"></param>
		protected virtual void PopulateDifferenceDetectorWithProperties(
			Type entityType, object entity, IEntityDifferenceDetector entityDifferenceDetector)
		{
			PropertyInfo[] propertyInfos = entityType.GetProperties(BindingFlags.Instance | BindingFlags.Public);
			foreach (PropertyInfo pi in propertyInfos)
			{
				// NOVA-2183 - USE THE 4.0 VERSION
				//DifferenceDetectorAttribute attr = pi.GetCustomAttribute<DifferenceDetectorAttribute>(true);
				DifferenceDetectorAttribute attr = 
					pi.GetCustomAttributes(typeof(DifferenceDetectorAttribute), true).FirstOrDefault() as DifferenceDetectorAttribute;
				IDifferenceDetector propertyDifferenceDetector = attr != null ?
					attr.GetDifferenceDetector(pi.PropertyType, DifferenceDetectorTypeMapFactory) 
					: null;
				if (propertyDifferenceDetector != null)
				{
					entityDifferenceDetector.Properties.Add(
						new PropertyDifferenceSource(entityType, pi.Name,
							propertyDifferenceDetector, attr.GetValueReader()));
				}
			}
		}


		/// <summary>
		/// Creates PropertySimilarityDetectors for properties that have SimilarityDetectorAttributes.
		/// </summary>
		/// <param name="entitySimilarityDetector"></param>
		protected virtual void PopulateSimilarityDetectorWithProperties(
			Type entityType, object entity, IEntitySimilarityDetector entitySimilarityDetector)
		{
			PropertyInfo[] propertyInfos = entityType.GetProperties(BindingFlags.Instance | BindingFlags.Public);
			foreach (PropertyInfo pi in propertyInfos)
			{
				// NOVA-2183 - USE THE 4.0 VERSION
				//SimilarityDetectorAttribute attr = pi.GetCustomAttribute<SimilarityDetectorAttribute>(true);
				SimilarityDetectorAttribute attr = 
					pi.GetCustomAttributes(typeof(SimilarityDetectorAttribute), true).FirstOrDefault() as SimilarityDetectorAttribute;
				ISimilarityDetector propertySimilarityDetector = attr != null ?
					attr.GetSimilarityDetector(pi.PropertyType, this.SimilarityDetectorTypeMapFactory) :
					null;
				if (propertySimilarityDetector is IValueSimilarityDetector)
				{
					entitySimilarityDetector.Properties.Add(
						new PropertySimilaritySource(entityType, pi.Name,
							(IValueSimilarityDetector)propertySimilarityDetector,
							attr.GetValueReader()));
				}
			}
		}

		public override bool SupportsType(Type entityType)
		{
			return IsRegistered(entityType);
		}

		public override bool TryGetKey(object entity, out string key)
		{
			key = GetKey(entity);
			return key != null;
		}

		protected override IEntityDifferenceDetector GetEntityDifferenceDetector(Type entityType, object entity)
		{
			return GetEntityDifferenceDetector(entityType);
		}

		protected override IEntitySimilarityDetector GetEntitySimilarityDetector(Type entityType, object entity)
		{
			return GetEntitySimilarityDetector(entityType);
		}
	}
}
