using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Determines if a property should be included in the comparison.
	/// </summary>
	/// <remarks>
	/// <para>Example case: The Mode property on a class has 3 values,
	/// and each dictate variations in the list of properties it supports.
	/// Use this to detect the value of Mode and identify properties to include.</para>
	/// </remarks>
	/// <param name="entitySource"></param>
	/// <param name="differenceSource"></param>
	/// <returns>When true, include the Property Similarity Source.
	/// This class always returns true.</returns>
	public delegate bool IncludeSimilarityPropertyHandler(
		IEntitySource entitySource, IPropertySimilaritySource differenceSource);

	/// <summary>
	/// The standard implementation of IEntitySimilarityDetector.
	/// It uses the IPropertySimilarityDetectors found on each
	/// EntitySource's Properties list.
	/// </summary>
	/// <remarks>
	/// <para>The rating returned by SimilarityRating is the average
	/// of the results found on individual properties.</para>
	/// </remarks>
	public class EntitySimilarityDetector : IEntitySimilarityDetector
	{
		public EntitySimilarityDetector()
		{

			Properties = new List<PropertySimilaritySource>();
			_entityStateIncludesProperty = CreateEntityStateIncludesProperty();
			if (_entityStateIncludesProperty != null)
				IncludePropertyHandler = (entitySource, propertySource) =>
					_entityStateIncludesProperty.IncludeProperty(entitySource, propertySource.GetName());
			else
				IncludePropertyHandler = DefaultIncludeProperty;
			AreComparableTypesHandler = DefaultAreComparableTypes;
		}

		/// <summary>
		/// A list of Properties and their similarity detectors.
		/// </summary>
		/// <remarks>
		/// <para>The list should only contain properties that need to be compared.</para>
		/// </remarks>
		public List<PropertySimilaritySource> Properties { get; private set; }


		/// <summary>
		/// Determines the minimum rating for RatedTheSame to return true.
		/// </summary>
		/// <value>
		/// <para>By default, it is 100 (exact match).</para>
		/// </value>
		public int RatingMinimumForSame { get; set; } = EntitySimilarityAlgorithm.ExactMatch;

		/// <summary>
		/// When using the SimilarityRating function, any rating below this value
		/// immediately causes the function to return NoMatch.
		/// </summary>
		/// <value>
		/// <para>It defaults to 50.</para>
		/// </value>
		public int RatingMinimumForNoMatch { get; set; } = 50;

		/// <summary>
		/// A function that determines if two types are similar enough to be compared.
		/// </summary>
		/// <remarks>
		/// <para>This is setup with a default that requires the types to be identical.</para>
		/// </remarks>
		public AreComparableTypesHandler AreComparableTypesHandler
		{
			get { return _areComparableTypesHandler; }
			set
			{
				if (value == null)
					_areComparableTypesHandler = DefaultAreComparableTypes;
				else
					_areComparableTypesHandler = value;
			}
		}
		private AreComparableTypesHandler _areComparableTypesHandler;

		/// <summary>
		/// A function that determines if the property should be included in the comparison.
		/// </summary>
		/// <remarks>
		/// <para>Example case: The Mode property on a class has 3 values,
		/// and each dictate variations in the list of properties it supports.
		/// Use this to detect the value of Mode and identify properties to include.</para>
		/// <para>When not assigned, it includes all properties.</para>
		/// <para>You can supply an implementation of IEntityStateIncludesProperty
		/// by overridding CreateEntityStateIncludesProperty to automatically
		/// set this up.</para>
		/// </remarks>
		public IncludeSimilarityPropertyHandler IncludePropertyHandler
		{
			get { return _includePropertyHandler; }
			set
			{
				if (value == null)
					_includePropertyHandler = DefaultIncludeProperty;
				else
					_includePropertyHandler = value;
			}
		}
		private IncludeSimilarityPropertyHandler _includePropertyHandler;

		/// <summary>
		/// If your class needs an IEntityStateIncludesProperty class,
		/// create it here and the IncludePropertyHandler will automatically setup
		/// to use it. Return null if IEntityStateIncludesProperty is not needed.
		/// </summary>
		/// <returns>This class returns null.</returns>
		protected virtual IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return null;
		}
		/// <summary>
		/// Holds the instance of IEntityStateIncludesProperty so memory
		/// from this instance is cleaned up.
		/// </summary>
		IEntityStateIncludesProperty _entityStateIncludesProperty;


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
		/// <param name="originalEntitySource"></param>
		/// <param name="revisionEntitySource"></param>
		/// <param name="factory"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Entity types that are not recognized always return 0.</returns>
		/// 
		public virtual int SimilarityRating(object originalEntity, object revisionEntity, 
			IEntitySourceMakerFactory factory)
		{
			if ((originalEntity is IEntitySource) || (revisionEntity is IEntitySource))
				return SimilarityRating((IEntitySource)originalEntity, (IEntitySource)revisionEntity, factory);

			if ((originalEntity == null) || (revisionEntity == null))
			{
				return EntitySimilarityAlgorithm.NoMatch;
			}

			if (!AreComparableTypesHandler(originalEntity, revisionEntity))
			{
				return EntitySimilarityAlgorithm.NoMatch;
			}

#if true
			IEntitySource originalEntitySource = factory.CreateEntitySource(
				originalEntity.GetType(), originalEntity, true);
			IEntitySource revisionEntitySource = factory.CreateEntitySource(
				revisionEntity.GetType(), revisionEntity, true);
#else

			IEntitySourceMaker originalMaker = factory.Create(originalEntity.GetType());
			IEntitySourceMaker revisionMaker = factory.Create(revisionEntity.GetType());

			IEntitySource originalEntitySource = originalMaker.Create(
				originalEntity.GetType(), originalEntity, factory);
			IEntitySource revisionEntitySource = revisionMaker.Create(
				revisionEntity.GetType(), revisionEntity, factory);
#endif
			return SimilarityRating(originalEntitySource, revisionEntitySource, factory);
		}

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
		/// <param name="originalEntitySource"></param>
		/// <param name="revisionEntitySource"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Entity types that are not recognized always return 0.</returns>
		public virtual int SimilarityRating(IEntitySource originalEntitySource, IEntitySource revisionEntitySource,
			IEntitySourceMakerFactory factory)
		{
			IEntitySimilarityDetector originalSimilarityDetector = originalEntitySource.EntitySimilarityDetector;
			IEntitySimilarityDetector revisionSimilarityDetector = revisionEntitySource.EntitySimilarityDetector;

			if ((originalSimilarityDetector == null) || (revisionSimilarityDetector == null))
				return EntitySimilarityAlgorithm.NoMatch;

			object originalEntity = originalEntitySource.Entity;
			object revisionEntity = revisionEntitySource.Entity;

			if (!AreComparableTypesHandler(originalEntity, revisionEntity))
				return EntitySimilarityAlgorithm.NoMatch;

			int count = 0;
			int total = 0;
			bool foundExactMatch = false;
			foreach (var originalProperty in originalSimilarityDetector.Properties)
			{
				if (!IncludePropertyHandler(originalEntitySource, originalProperty))
					continue;
				string propertyName = originalProperty.GetName();
				IPropertySimilaritySource revisionProperty = 
					revisionSimilarityDetector.Properties.FirstOrDefault(x => x.GetName() == propertyName);
				if (revisionProperty != null)
				{
					int rating = originalProperty.SimilarityDetector.SimilarityRating(
						originalProperty.GetValue(originalEntity), revisionProperty.GetValue(revisionEntity), factory);
					if (RatingMinimumForNoMatch > rating)
						return EntitySimilarityAlgorithm.NoMatch;
					if (rating == EntitySimilarityAlgorithm.ExactMatch)
						foundExactMatch = true;
					else
					{
						total += rating;
						count++;
					}
				}

			}
			if (count > 0)
				return Convert.ToInt32(Math.Round(Convert.ToDouble(total) / count));
			return foundExactMatch ? EntitySimilarityAlgorithm.ExactMatch : EntitySimilarityAlgorithm.NoMatch;
		}
	

		/// <summary>
		/// Determines if the rating means they are the same (even if not identical).
		/// </summary>
		/// <remarks>
		/// <para>Ratings greater or equal to the RatingMinimumForSame property
		/// are considered true.</para>
		/// </remarks>
		/// <param name="rating">A value 1 to 100, where is is closes
		/// to no match and 100 is a perfect match.</param>
		/// <returns>True when they are the same.</returns>
		public virtual bool RatedTheSame(int rating)
		{
			return rating >= RatingMinimumForSame;
		}

		/// <summary>
		/// Determines if all properties that check for similarity
		/// rate their values the same.
		/// </summary>
		/// <param name="originalEntitySource"></param>
		/// <param name="revisionEntitySource"></param>
		/// <param name="factory"></param>
		/// <returns>When true, all properties are rated the same.</returns>
		public virtual bool AllPropertiesRatedTheSame(IEntitySource originalEntitySource, 
			IEntitySource revisionEntitySource, IEntitySourceMakerFactory factory)
		{
			IEntitySimilarityDetector originalSimilarityDetector = originalEntitySource.EntitySimilarityDetector;
			IEntitySimilarityDetector revisionSimilarityDetector = revisionEntitySource.EntitySimilarityDetector;

			if ((originalSimilarityDetector == null) || 
				(revisionSimilarityDetector == null))
				return false;
			object originalEntity = originalEntitySource.Entity;
			object revisionEntity = revisionEntitySource.Entity;

			if (!AreComparableTypesHandler(originalEntity, revisionEntity))
				return false;

			bool foundOne = false;
			foreach (var originalProperty in originalSimilarityDetector.Properties)
			{
				if (!IncludePropertyHandler(originalEntitySource, originalProperty))
					continue;
				string propertyName = originalProperty.GetName();
				IPropertySimilaritySource revisionProperty = 
					revisionSimilarityDetector.Properties.FirstOrDefault(x => x.GetName() == propertyName);
				if (revisionProperty != null)
				{
					int rating = originalProperty.SimilarityDetector.SimilarityRating(
						originalProperty.GetValue(originalEntity), revisionProperty.GetValue(revisionEntity), factory);
					if (!originalProperty.SimilarityDetector.RatedTheSame(rating))
						return false;
					foundOne = true;
				}
				
			}
			return foundOne;
		}


		/// <summary>
		/// Default for AreComparableTypesHandler.
		/// Determines if the two entity types are identical.
		/// </summary>
		/// <param name="originalEntity"></param>
		/// <param name="revisionEntity"></param>
		/// <returns>When true, the types are identical.</returns>
		private bool DefaultAreComparableTypes(object originalEntity, object revisionEntity)
		{
			return originalEntity.GetType() == revisionEntity.GetType();
		}

		/// <summary>
		/// For the IncludePropertyHandler when it is not assigned.
		/// This always returns true.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="differenceSource"></param>
		/// <returns>Always true.</returns>
		private bool DefaultIncludeProperty(IEntitySource entitySource, IPropertySimilaritySource differenceSource)
		{
			return true;
		}
	}
}
