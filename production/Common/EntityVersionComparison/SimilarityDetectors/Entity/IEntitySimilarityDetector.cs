using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Used by EntitySimilarityAlgorithm to know how to process the 
	/// properties of a specific entity type.
	/// </summary>
	public interface IEntitySimilarityDetector : ISimilarityDetector
	{

		/// <summary>
		/// A list of Properties and their similarity detectors.
		/// </summary>
		List<PropertySimilaritySource> Properties { get; }

		/// <summary>
		/// Evaluates two Entities against each other based on rules supplied
		/// for each entity type. It returns a rating of 0 to 100 to determine how
		/// similar they are. 0 means no match. 100 means a perfect match.
		/// This version converts non-EntitySources into EntitySources.
		/// </summary>
		/// <remarks>
		/// <para>The rating returned is based on these rules:</para>
		/// <para>* The average of the results found on individual properties,
		/// excluding those that are an exact match.</para>
		/// <para>* If any property rating is below MinimumRatingForNoMatch,
		/// it immediately returns NoMatch.</para>
		/// <para>* If all properties are ExactMatch, it returns ExactMatch.</para>
		/// <para>* If entities supplied are not supported, it returns NoMatch.</para>
		/// <para>* Properties not found in both EntitySources are ignored.</para>
		/// <para>EntitySources provides an IPropertySimilarityDetector
		/// for each property that it wants evaluated. The implementation 
		/// of this class can use or ignore those as desired.</para>
		/// </remarks>
		/// <param name="entity1"></param>
		/// <param name="entity2"></param>
		/// <param name="factory"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Entity types that are not recognized always return 0.</returns>
		int SimilarityRating(object entity1, object entity2, 
			IEntitySourceMakerFactory factory);

		/// <summary>
		/// Evaluates two Entities against each other based on rules supplied
		/// for each entity type. It returns a rating of 0 to 100 to determine how
		/// similar they are. 0 means no match. 100 means a perfect match.
		/// </summary>
		/// <remarks>
		/// <para>The rating returned is based on these rules:</para>
		/// <para>* The average of the results found on individual properties,
		/// excluding those that are an exact match.</para>
		/// <para>* If any property rating is below MinimumRatingForNoMatch,
		/// it immediately returns NoMatch.</para>
		/// <para>* If all properties are ExactMatch, it returns ExactMatch.</para>
		/// <para>* If entities supplied are not supported, it returns NoMatch.</para>
		/// <para>* Properties not found in both EntitySources are ignored.</para>
		/// <para>EntitySources provides an IPropertySimilarityDetector
		/// for each property that it wants evaluated. The implementation 
		/// of this class can use or ignore those as desired.</para>
		/// </remarks>
		/// <param name="entity1"></param>
		/// <param name="entity2"></param>
		/// <param name="factory"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Entity types that are not recognized always return 0.</returns>
		int SimilarityRating(IEntitySource entity1, IEntitySource entity2, 
			IEntitySourceMakerFactory factory);

		/// <summary>
		/// Determines if all properties that check for similarity
		/// rate their values the same.
		/// </summary>
		/// <param name="entity1"></param>
		/// <param name="entity2"></param>
		/// <param name="factory"></param>
		/// <returns>When true, all properties are rated the same.</returns>
		bool AllPropertiesRatedTheSame(IEntitySource entity1, IEntitySource entity2,
			IEntitySourceMakerFactory factory);

	}
}
