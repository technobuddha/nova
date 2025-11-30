using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults.Entity;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors.Value
{
	/// <summary>
	/// For properties that contain entities. The entity must have an EntityDifferenceDetector
	/// registered, or the DifferenceDetectorAttribute. That EntityDifferenceDetector
	/// is used to perform the work of the Differences function.
	/// </summary>
	/// <remarks>
	/// <para>This supports polymorphic properties by always using the type
	/// of the actual entity to determine the EntityDifferenceDetector
	/// and build EntitySources from the factory.</para>
	/// </remarks>
	public class EntityPropertyValueDifferenceDetector : IValueDifferenceDetector
	{
		/// <summary>
		/// The EntityDifferenceDetector itself knows how to take two entities and resolve
		/// them into respective EntityDifferenceDetectors and EntitySources.
		/// It is used here.
		/// </summary>
		/// <param name="originalEntity"></param>
		/// <param name="revisionEntity"></param>
		/// <param name="includeNoChange"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		public List<IDifferenceResult> Differences(object originalEntity, object revisionEntity, bool includeNoChange, IEntitySourceMakerFactory factory)
		{
			IEntityDifferenceDetector entityDifferenceDetector = 
				CreateEntityDifferenceDetector(originalEntity, revisionEntity, factory);

			EntityDifferenceResult diffResult = new EntityDifferenceResult(originalEntity.GetType().Name, "NA");
			diffResult.PropertyDifferenceResults.AddRange(
				entityDifferenceDetector.Differences(originalEntity, revisionEntity, includeNoChange, factory));
			return new List<IDifferenceResult>() { diffResult };
		}

		public object PrepareValue(object value)
		{
			return value;
		}

		/// <summary>
		/// EntityDifferenceDetector provides several useful method that you can override.
		/// If you do, override this method to supply your implementation.
		/// </summary>
		/// <param name="originalEntity"></param>
		/// <param name="revisionEntity"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected virtual IEntityDifferenceDetector CreateEntityDifferenceDetector(object originalEntity, object revisionEntity, IEntitySourceMakerFactory factory)
		{
			Type entityType = originalEntity != null ? originalEntity.GetType() : (revisionEntity != null ? revisionEntity.GetType() : null);
			IEntityDifferenceDetector result = null;
			if (entityType != null)
				result = factory.ResolveEntityDifferenceDetector(entityType);
			if (result == null)
				result = new EntityDifferenceDetector();
			return result;
		}

	}
}
