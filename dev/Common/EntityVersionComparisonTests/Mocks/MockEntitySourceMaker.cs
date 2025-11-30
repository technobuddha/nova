using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.Factories;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	public class MockEntitySourceMaker : IEntitySourceMaker
	{
		/// <summary>
		/// Resolves the Key, if it exists, on the entity.
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="key"></param>
		/// <returns>The key found or not.</returns>
		public bool TryGetKey(object entity, out string key)
		{
			if (entity is KeyedEntity)
			{
				key = ((KeyedEntity)entity).Key;
				return true;
			}
			key = null;
			return false;
		}

		public IEntitySource Create(Type entityType, object entity, IEntitySourceMakerFactory factory)
		{
			string key;
			IEntityDifferenceDetector entityDifferenceDetector = null;
			IEntitySimilarityDetector entitySimilarityDetector = null;
			IDetectorFactoryProperties dfdFactory = factory as IDetectorFactoryProperties;
			if (dfdFactory != null)
			{
				entityDifferenceDetector = factory.ResolveEntityDifferenceDetector(entityType);
				entitySimilarityDetector = factory.ResolveEntitySimilarityDetector(entityType);
			}
			if (TryGetKey(entity, out key))
				return new IdentityEntitySource(entityType.Name, key, entity, 
					entityDifferenceDetector, entitySimilarityDetector);
			return new EntitySource(entityType.Name, entity, 
				entityDifferenceDetector, entitySimilarityDetector);
		}
/*
		public IIdentityEntitySource Create(Type entityType, string key, object entity)
		{
			return new IdentityEntitySource(entityType.Name, key, entity);
		}
*/
		public bool SupportsType(Type entityType)
		{
			return true;
		}
	}
}
