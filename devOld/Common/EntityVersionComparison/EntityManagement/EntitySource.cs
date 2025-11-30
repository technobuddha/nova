using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Represents a single entity that does not have a primary key,
	/// including its difference and similarity detectors.
	/// </summary>
	public class EntitySource : BaseEntitySource
	{
		public EntitySource(string entityName, object entity, IEntityDifferenceDetector differenceDetector) 
			: base(entityName, entity, differenceDetector)
		{
		}
		public EntitySource(string entityName, object entity) 
			: base(entityName, entity)
		{
		}

		public EntitySource(string entityName, object entity, IEntitySimilarityDetector similarityDetector) 
			: base(entityName, entity, similarityDetector)
		{
		}

		public EntitySource(string entityName, object entity, IEntityDifferenceDetector differenceDetector = null, IEntitySimilarityDetector similarityDetector = null) 
			: base(entityName, entity, differenceDetector, similarityDetector)
		{
		}
	}
}
