using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Reflection;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.Factories;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// Returns AttributeSuppliedEntitySourceMaker and overrides it when
	/// the entity type has the EntitySourceMakerAttribute.
	/// </summary>
	public class AttributeSuppliedEntitySourceMakerFactory : 
		IEntitySourceMakerFactory,
		IDetectorFactoryProperties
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
				if (_differenceDetectorTypeMapFactory == null)
					_differenceDetectorTypeMapFactory = new DifferenceDetectorTypeMapFactory();
				return _differenceDetectorTypeMapFactory;
			}
			set { _differenceDetectorTypeMapFactory = value; }
		}
		private DifferenceDetectorTypeMapFactory _differenceDetectorTypeMapFactory;
		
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
				if (_similarityDetectorTypeMapFactory == null)
					_similarityDetectorTypeMapFactory = new SimilarityDetectorTypeMapFactory();
				return _similarityDetectorTypeMapFactory;
			}
			set { _similarityDetectorTypeMapFactory = value; }
		}
		private SimilarityDetectorTypeMapFactory _similarityDetectorTypeMapFactory;

		public virtual IEntitySourceMaker Create(Type entityType)
		{
			// NOVA-2183 - USE THE 4.0 VERSION
			//EntitySourceMakerAttribute attr = entityType.GetCustomAttribute<EntitySourceMakerAttribute>(true);
			EntitySourceMakerAttribute attr = entityType.GetCustomAttributes(typeof(EntitySourceMakerAttribute), true).FirstOrDefault() as EntitySourceMakerAttribute;
			IEntitySourceMaker maker = 
				((attr != null) && (attr.EntitySourceMakerType != null)) ?
				(IEntitySourceMaker)Activator.CreateInstance(attr.EntitySourceMakerType) :
				new AttributeSuppliedEntitySourceMaker();
			if (maker is IDetectorFactoryProperties)
			{
				((IDetectorFactoryProperties)maker).DifferenceDetectorTypeMapFactory =
					this.DifferenceDetectorTypeMapFactory;
				((IDetectorFactoryProperties)maker).SimilarityDetectorTypeMapFactory =
					this.SimilarityDetectorTypeMapFactory;
			}
			return maker;
		}

		/// <summary>
		/// Creates an EntitySource by resolving the maker.
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="entity"></param>
		/// <returns></returns>
		/// <exception cref="ArgumentException">EntityType does not have a maker.</exception>
		public virtual IEntitySource CreateEntitySource(Type entityType, object entity, bool throwWhenNotFound = false)
		{
			IEntitySourceMaker maker = Create(entityType);
			if (maker != null)
				return maker.Create(entityType, entity, this);
			if (throwWhenNotFound)
				throw new ArgumentException($"Could not create an EntitySourceMaker for the type [{entityType.Name}].");
			return null;
		}


		/// <summary>
		/// Attempts to return an EntityDifferenceDetector associated with the EntityType.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>The EntityDifferenceDetector instance or null if entitytype is not found.</returns>
		public virtual IEntityDifferenceDetector ResolveEntityDifferenceDetector(Type entityType)
		{
			if (DifferenceDetectorTypeMapFactory.IsMapped(entityType))
				return DifferenceDetectorTypeMapFactory.Create(entityType, false) as IEntityDifferenceDetector;
			IEntitySourceMaker maker = Create(entityType);
			if (maker is IEntityConfigurationMaker)
			{
				EntityConfiguration configuration = ((IEntityConfigurationMaker)maker).GetConfiguration(entityType);
				return configuration.DifferenceDetector;
			}
			return null;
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

	}
}
