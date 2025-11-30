using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	public class ChildSupportedEntitySource : IdentityEntitySource, IEntitySourceWithChildren
	{
		public IList<IEntitySource> ChildrenEntitySources
		{
			get
			{
				return _childrenEntitySources;
			}
		}

		private IList<IEntitySource> _childrenEntitySources = new List<IEntitySource>();

		public ChildSupportedEntitySource(string entityName, string key, object entity,
			IEntityDifferenceDetector differenceDetector,
			IEntitySimilarityDetector similarityDetector) :
			base (entityName, key, entity, differenceDetector, similarityDetector)
		{
		}
		public ChildSupportedEntitySource(string entityName, string key, object entity) : 
			base (entityName, key, entity, (IEntityDifferenceDetector) null, (IEntitySimilarityDetector)null)
		{
		}

		public ChildSupportedEntitySource(string entityName, string key, object entity,
			IEntityDifferenceDetector differenceDetector) : 
			base (entityName, key, entity, differenceDetector, null)
		{
		}

		public ChildSupportedEntitySource(string entityName, string key, object entity,
			IEntitySimilarityDetector similarityDetector) : 
			base (entityName, key, entity, null, similarityDetector)
		{
		}


	}
	public class ChildSupportingRegisteredTypeEntitySourceMaker : RegisteredTypeEntitySourceMaker
	{
		protected override IIdentityEntitySource CreateIdentityEntitySource(Type entityType, string key, object entity, IEntityDifferenceDetector entityDifferenceDetector, IEntitySimilarityDetector entitySimilarityDetector, IEntitySourceMakerFactory factory)
		{
			return new ChildSupportedEntitySource(entityType.Name, key, entity, entityDifferenceDetector, entitySimilarityDetector);
		}
	}
}
