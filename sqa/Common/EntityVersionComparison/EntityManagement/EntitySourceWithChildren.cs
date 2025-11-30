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
	/// Expands EntitySource for those that have children to contribute to a tree or list.
	/// </summary>
	public class EntitySourceWithChildren : EntitySource, IEntitySourceWithChildren
	{
		public EntitySourceWithChildren(string entityName, object entity, 
			IEntityDifferenceDetector differenceDetector) 
			: base(entityName, entity, differenceDetector)
		{
		}
		public EntitySourceWithChildren(string entityName, object entity) 
			: base(entityName, entity)
		{
		}

		public EntitySourceWithChildren(string entityName, object entity, 
			IEntitySimilarityDetector similarityDetector) 
			: base(entityName, entity, similarityDetector)
		{
		}

		public EntitySourceWithChildren(string entityName, object entity, 
			IEntityDifferenceDetector differenceDetector = null, 
			IEntitySimilarityDetector similarityDetector = null) 
			: base(entityName, entity, differenceDetector, similarityDetector)
		{
		}

		/// <summary>
		/// Returns EntitySources for child entities.
		/// </summary>
		/// <returns></returns>
		public IList<IEntitySource> ChildrenEntitySources
		{
			get
			{
				if (_childrenEntitySources == null)
					_childrenEntitySources = new List<IEntitySource>();
				return _childrenEntitySources;
			}
		}
		private IList<IEntitySource> _childrenEntitySources;

		public override string ToString()
		{
			string result = base.ToString() + "Children: ";
			result += _childrenEntitySources != null ? _childrenEntitySources.Count.ToString() : "0";
			return result;
		}

	}
}
