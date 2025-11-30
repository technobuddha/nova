using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// Creates instances of IEntitySourceMaker based on the entity type supplied.
	/// </summary>
	public interface IEntitySourceMakerFactory
	{
		/// <summary>
		/// Returns an EntitySourceMaker
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		/// <exception cref="ArgumentException">When the entityType is unknown.</exception>
		IEntitySourceMaker Create(Type entityType);

		/// <summary>
		/// Creates an EntitySource by resolving the maker.
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="entity"></param>
		/// <returns></returns>
		IEntitySource CreateEntitySource(Type entityType, object entity, bool throwWhenNotFound = false);

		/// <summary>
		/// Attempts to return an EntityDifferenceDetector associated with the EntityType.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>The EntityDifferenceDetector instance or null if entitytype is not found.</returns>
		IEntityDifferenceDetector ResolveEntityDifferenceDetector(Type entityType);

		/// <summary>
		/// Attempts to return an EntitySimilarityDetector associated with the EntityType.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns>The EntitySimilarityDetector instance or null if entitytype is not found.</returns>
		IEntitySimilarityDetector ResolveEntitySimilarityDetector(Type entityType);

	}
}
