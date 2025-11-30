using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// 
	/// This algorithm determines if two entities of different keys represent the same entity.
	/// It can demand that all properties are identical, but often small changes
	/// such as a few characters different in a string, should still be considered the same.
	/// </summary>
	/// <remarks>
	/// <para>Sometimes an entity is deleted, then readded to represent the same thing.
	/// The key has changed but the entity can be seen as the same by matching properties.</para>
	/// <para>If you want to support an entity type here, you must register the entity
	/// name and property list to compare. Each property can either match identically
	/// or use a SimilarityDetector class to rate how similar the two properties are.</para>
	/// </remarks>
	public class EntitySimilarityAlgorithm
	{
		public const int NoMatch = 0;
		public const int ExactMatch = 100;


		/// <summary>
		/// Evaluates two entities to determine if they are considered the same,
		/// even if they are not identical.
		/// </summary>
		/// <param name="entity1"></param>
		/// <param name="entity2"></param>
		/// <returns>True when they are the same.</returns>
		public bool AllPropertiesRatedTheSame(IEntitySource entity1, IEntitySource entity2,
			IEntitySourceMakerFactory factory)
		{
			if ((entity1 == null) || (entity2 == null))
				return false;
			if (entity1.EntityName != entity2.EntityName)
				return false;
			if (entity1.EntitySimilarityDetector == null)
				return false;

			return entity1.EntitySimilarityDetector.AllPropertiesRatedTheSame(entity1, entity2, factory);

		}

		/// <summary>
		/// Evaluates two Entities against each other based on rules supplied
		/// for each entity type. It returns a rating of 0 to 100 to determine how
		/// similar they are. 0 means no match. 100 means a perfect match.
		/// </summary>
		/// <remarks>
		/// <para>If entities supplied are not supported, this returns a 0.</para>
		/// </remarks>
		/// <param name="entity1"></param>
		/// <param name="entity2"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Entity types that are not recognized always return 0.</returns>
		public int SimilarityRating(IEntitySource entity1, IEntitySource entity2, IEntitySourceMakerFactory factory)
		{
			IEntitySimilarityDetector entitySimilarityDetector = null;
			return SimilarityRating(entity1, entity2, factory, out entitySimilarityDetector);
		}

		/// <summary>
		/// Evaluates two Entities against each other based on rules supplied
		/// for each entity type. It returns a rating of 0 to 100 to determine how
		/// similar they are. 0 means no match. 100 means a perfect match.
		/// </summary>
		/// <remarks>
		/// <para>If entities supplied are not supported, this returns a 0.</para>
		/// </remarks>
		/// <param name="entity1"></param>
		/// <param name="entity2"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Entity types that are not recognized always return 0.</returns>
		protected int SimilarityRating(IEntitySource entity1, IEntitySource entity2,
			IEntitySourceMakerFactory factory,
			out IEntitySimilarityDetector entitySimilarityDetector)
		{
			entitySimilarityDetector = null;
			if ((entity1 == null) || (entity2 == null))
				return NoMatch;
			if (entity1.EntityName != entity2.EntityName)
				return NoMatch;
			if ((entity1.Entity == null) || (entity2.Entity == null))
				return NoMatch;
			if (entity1.EntitySimilarityDetector == null)
				return NoMatch;
			return entity1.EntitySimilarityDetector.SimilarityRating(entity1, entity2, factory);

		}
	}
}
