using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.Factories;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	/// <summary>
	/// Always returns the same EntitySourceMaker.
	/// </summary>
	public class MockEntitySourceMakerFactory : IEntitySourceMakerFactory, IDetectorFactoryProperties
	{
		public IEntitySourceMaker Create(Type entityType)
		{
			return new MockEntitySourceMaker();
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

	}

}
