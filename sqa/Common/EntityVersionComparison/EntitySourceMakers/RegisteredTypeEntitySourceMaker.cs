using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// Implements IEntitySourceMaker to support multiple entity types.
	/// They must be registered with the Register method to be supported.
	/// </summary>
	public class RegisteredTypeEntitySourceMaker : BaseRegisteredTypeEntitySourceMaker
	{
		/// <summary>
		/// Checks against registered types.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>When true, the entity type is registered.</returns>
		public override bool SupportsType(Type entityType)
		{
			return IsRegistered(entityType);
		}

		/// <summary>
		/// Gets the key associated with the entity.
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="key"></param>
		/// <returns></returns>
		public override bool TryGetKey(object entity, out string key)
		{
			if (entity == null)
				throw new ArgumentNullException(nameof(entity));
			EntityConfiguration configuration = GetConfiguration(entity.GetType());
			if (configuration != null)
			{
				if (configuration.KeyRetrievalHandler != null)
				{
					key = configuration.KeyRetrievalHandler(entity);
					return key != null;
				}
				else
				{
					key = null;
					return false;
				}
			}
			throw UnregisteredEntityError(entity); 
		}

		/// <summary>
		/// Get the DifferenceDetector
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="entity"></param>
		/// <returns>Returns the Difference Detector or null if the type does not support one.</returns>
		/// <exception cref="ArgumentException">EntityType is not registered.</exception>
		protected override IEntityDifferenceDetector GetEntityDifferenceDetector(Type entityType, object entity)
		{
			return GetEntityDifferenceDetector(entityType);
		}

		/// <summary>
		/// Get the SimilarityDetector
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="entity"></param>
		/// <returns>Returns the Similarity Detector or null if the type does not support one.</returns>
		/// <exception cref="ArgumentException">EntityType is not registered.</exception>
		protected override IEntitySimilarityDetector GetEntitySimilarityDetector(Type entityType, object entity)
		{
			return GetEntitySimilarityDetector(entityType);
		}

		/// <summary>
		/// User is assumed to have supplied properties when they passed in
		/// the Detectors to the Register method.
		/// </summary>
		/// <param name="entityDifferenceDetector"></param>
		/// <param name="entitySimilarityDetector"></param>
		protected override void PopulateDetectorsWithProperties(
			Type entityType, object entity, 
			IEntityDifferenceDetector entityDifferenceDetector, 
			IEntitySimilarityDetector entitySimilarityDetector, 
			IEntitySourceMakerFactory factory)
		{
			
		}
	}
}
