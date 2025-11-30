using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors.Value
{
#if true
	/// <summary>
	/// For properties that contain entities. The entity must have an EntitySimilarityDetector
	/// registered, or the SimilarityDetectorAttribute. That EntitySimilarityDetector
	/// is used to perform the work of the Similarities function.
	/// </summary>
	/// <remarks>
	/// <para>This supports polymorphic properties by always using the type
	/// of the actual entity to determine the EntitySimilarityDetector
	/// and build EntitySources from the factory.</para>
	/// </remarks>
	public class EntityPropertyValueSimilarityDetector : IValueSimilarityDetector
	{
		/// <summary>
		/// The EntitySimilarityDetector itself knows how to take two entities and resolve
		/// them into respective EntitySimilarityDetectors and EntitySources.
		/// It is used here.
		public virtual int SimilarityRating(object originalEntity, object revisionEntity, 
			IEntitySourceMakerFactory factory)
		{
			IEntitySimilarityDetector entitySimilarityDetector = CreateEntitySimilarityDetector(
				originalEntity, revisionEntity, factory);
			return entitySimilarityDetector.SimilarityRating(originalEntity, revisionEntity, factory);
		}

		public bool RatedTheSame(int rating)
		{
			throw new NotImplementedException();
		}

		public object PrepareValue(object value)
		{
			return value;
		}

		/// <summary>
		/// EntitySimilarityDetector provides several useful method that you can override.
		/// If you do, override this method to supply your implementation.
		/// </summary>
		/// <param name="originalEntity"></param>
		/// <param name="revisionEntity"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected virtual IEntitySimilarityDetector CreateEntitySimilarityDetector(
			object originalEntity, object revisionEntity, 
			IEntitySourceMakerFactory factory)
		{
			return new EntitySimilarityDetector();
		}
	}
#endif
}
