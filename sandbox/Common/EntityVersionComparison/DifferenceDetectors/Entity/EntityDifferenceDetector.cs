using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults.Entity;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Evaluates the types to see if they are comparable with each other.
	/// When they are, they will be compared.
	/// </summary>
	/// <param name="originalEntity"></param>
	/// <param name="revisionEntity"></param>
	/// <returns>When true, they are comparable.</returns>
	public delegate bool AreComparableTypesHandler(object originalEntity, object revisionEntity);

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
	/// <returns>When true, include the Property Difference Source.
	/// This class always returns true.</returns>
	public delegate bool IncludeDifferencePropertyHandler(
		IEntitySource entitySource, IPropertyDifferenceSource differenceSource);

	/// <summary>
	/// Difference detector for entities.
	/// </summary>
	/// <remarks>
	/// <para>Must populate its Properties collection with PropertyDifferenceSources.
	/// However, that can be done automatically if properties have
	/// the appropriate attributes.</para>
	/// <para>If you want to vary which properties are actually used
	/// based on a value of the entity, override IncludeProperty.</para>
	/// </remarks>
	public class EntityDifferenceDetector : BaseEntityDifferenceDetector
	{
		public EntityDifferenceDetector() : base()
		{
			AreComparableTypesHandler = DefaultAreComparableTypes;

			_entityStateIncludesProperty = CreateEntityStateIncludesProperty();
			if (_entityStateIncludesProperty != null)
				IncludePropertyHandler = (entitySource, propertySource) =>
					_entityStateIncludesProperty.IncludeProperty(entitySource, propertySource.GetName());
			else
				IncludePropertyHandler = DefaultIncludeProperty;
		}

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
		public IncludeDifferencePropertyHandler IncludePropertyHandler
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
		private IncludeDifferencePropertyHandler _includePropertyHandler;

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
		protected IEntityStateIncludesProperty _entityStateIncludesProperty;

		/// <summary>
		/// Adds the DifferenceResults found after comparing original and revision values.
		/// </summary>
		/// <param name="originalEntity"></param>
		/// <param name="revisionEntity"></param>
		/// <param name="includeNoChange">When true, if there are no differences,
		/// always add a DifferenceResult that indicates it.</param>
		/// <param name="factory">To create EntitySources on child entities.</param>
		/// <returns>A list of 0 or more differences. If IncludeNoChangeInProperties is true,
		/// <returns>A list of 0 or more DifferenceResults. If includeNoChange is true,
		/// and there were no changes, there should be an item reflecting NoChange.</returns>
		public override List<IDifferenceResult> Differences(
			object originalEntity, object revisionEntity, bool includeNoChange,
			IEntitySourceMakerFactory factory)
		{
			if ((originalEntity is IEntitySource) || (revisionEntity is IEntitySource))
				return Differences((IEntitySource)originalEntity, (IEntitySource)revisionEntity, includeNoChange, factory);

			if ((originalEntity == null) || (revisionEntity == null))
			{
				return HandleNullEntities(originalEntity, revisionEntity, includeNoChange);
			}

			if (!AreComparableTypesHandler(originalEntity, revisionEntity))
			{
				List<IDifferenceResult> results = new List<IDifferenceResult>();
				results.Add(new TypeMismatchDifferenceResult(originalEntity, revisionEntity));
				return results;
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
			return Differences(originalEntitySource, revisionEntitySource, includeNoChange, factory);
		}

		/// <summary>
		/// Adds the DifferenceResults found after comparing original and revision values
		/// within EntitySources.
		/// </summary>
		/// <param name="originalEntitySource"></param>
		/// <param name="revisionEntitySource"></param>
		/// <param name="includeNoChange">When true, if there are no differences,
		/// always add a DifferenceResult that indicates it.</param>
		/// <param name="factory">To create EntitySources on child entities.</param>
		/// <returns>A list of 0 or more differences. If IncludeNoChangeInProperties is true,
		/// <returns>A list of 0 or more DifferenceResults. If includeNoChange is true,
		/// and there were no changes, there should be an item reflecting NoChange.</returns>
		public virtual List<IDifferenceResult> Differences(
			IEntitySource originalEntitySource, IEntitySource revisionEntitySource, bool includeNoChange,
			IEntitySourceMakerFactory factory)
		{
			if (originalEntitySource == null)
				throw new ArgumentNullException(nameof(originalEntitySource));
			if (revisionEntitySource == null)
				throw new ArgumentNullException(nameof(revisionEntitySource));
			if (factory == null)
				throw new ArgumentNullException(nameof(factory));

			object originalEntity = originalEntitySource.Entity;
			object revisionEntity = revisionEntitySource.Entity;

			if ((originalEntity == null) || (revisionEntity == null))
			{
				return HandleNullEntities(originalEntity, revisionEntity, includeNoChange);
			}

			List<IDifferenceResult> results = new List<IDifferenceResult>();
			if (!DefaultAreComparableTypes(originalEntity, revisionEntity))
			{
				results.Add(new TypeMismatchDifferenceResult(originalEntity, revisionEntity));
				return results;
			}

			IEntityDifferenceDetector originalDifferenceDetector = originalEntitySource.EntityDifferenceDetector;
			IEntityDifferenceDetector revisionDifferenceDetector = revisionEntitySource.EntityDifferenceDetector;
			if ((originalDifferenceDetector == null) || (revisionDifferenceDetector == null))
				return new List<IDifferenceResult>();

			foreach (IPropertyDifferenceSource originalProperty in originalDifferenceDetector.Properties)
			{
//				if (!IncludePropertyHandler(originalEntitySource, originalProperty))
//					continue;
				string propertyName = originalProperty.GetName();
				bool foundInRevision = IncludePropertyHandler(revisionEntitySource, originalProperty);

				IPropertyDifferenceSource revisionProperty = 
					revisionDifferenceDetector.Properties.Find(rp => rp.GetName() == propertyName);

				bool foundInOriginal = (revisionProperty != null) ?
					IncludePropertyHandler(originalEntitySource, revisionProperty) :
					false;
				if (!foundInOriginal && !foundInRevision)
					continue;

				if (!foundInRevision)
					revisionProperty = null;

				if (revisionProperty != null)
				{
					if (!foundInOriginal /*!IncludePropertyHandler(originalEntitySource, revisionProperty) */)
						continue;	// defer to the later loop. It indicates an addition
					List<IDifferenceResult> differences = originalProperty.DifferenceDetector.Differences(
							originalProperty.GetValue(originalEntity), 
							revisionProperty.GetValue(revisionEntity), 
							includeNoChange, factory);
					if (differences.Count > 0)
					{
						PropertyDifferenceResult propertyDifferenceResult = new PropertyDifferenceResult(propertyName, differences);
						results.Add(propertyDifferenceResult);
					}
				}
				else
				{
					// the property is no longer in the revision. Create removals
					List<IDifferenceResult> differences = originalProperty.DifferenceDetector.Differences(
							originalProperty.GetValue(originalEntity), null, includeNoChange, factory);
					if (differences.Count > 0)
					{
						PropertyDifferenceResult propertyDifferenceResult = new PropertyDifferenceResult(propertyName, differences);
						results.Add(propertyDifferenceResult);
					}
				}
			}

			// Properties that are not in the source. Create additions
			foreach (IPropertyDifferenceSource revisionProperty in revisionDifferenceDetector.Properties)
			{
//				if (!IncludePropertyHandler(revisionEntitySource, revisionProperty))
//					continue;

				string propertyName = revisionProperty.GetName();

				bool foundInOriginal = IncludePropertyHandler(originalEntitySource, revisionProperty);

				IPropertyDifferenceSource originalProperty = 
					originalDifferenceDetector.Properties.Find(rp => rp.GetName() == propertyName);

				bool foundInRevision = (originalProperty != null) ?
					IncludePropertyHandler(revisionEntitySource, originalProperty) :
					false;
				if (!foundInOriginal && !foundInRevision)
					continue;

				if (!foundInOriginal)
					originalProperty = null;


				if (originalProperty == null)
				{
					List<IDifferenceResult> differences = revisionProperty.DifferenceDetector.Differences(
							null, revisionProperty.GetValue(revisionEntity), includeNoChange, factory);
					if (differences.Count > 0)
					{
						PropertyDifferenceResult propertyDifferenceResult = new PropertyDifferenceResult(propertyName, differences);
						results.Add(propertyDifferenceResult);
					}
				}
			}
			return results;

		}

		/// <summary>
		/// Called when either entity has a null value
		/// to return the appropriate DifferenceResult: NullEntitiesDifferenceResult.
		/// </summary>
		/// <param name="originalEntity"></param>
		/// <param name="revisionEntity"></param>
		/// <param name="includeNoChange"></param>
		/// <returns></returns>
		protected virtual List<IDifferenceResult> HandleNullEntities(
			object originalEntity, object revisionEntity, bool includeNoChange)
		{
			List<IDifferenceResult> results = new List<IDifferenceResult>();

			if (includeNoChange || (originalEntity == revisionEntity))
				results.Add(new NullEntitiesDifferenceResult(originalEntity, revisionEntity));
			return results;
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
		private bool DefaultIncludeProperty(IEntitySource entitySource, IPropertyDifferenceSource differenceSource)
		{
			return true;
		}
		

	}
}
