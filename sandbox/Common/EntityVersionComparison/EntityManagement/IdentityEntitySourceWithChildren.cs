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
	/// Expands IdentityEntitySource for those that have children to contribute to a tree or list.
	/// </summary>
	public class IdentityEntitySourceWithChildren : IdentityEntitySource, IEntitySourceWithChildren
	{
		public IdentityEntitySourceWithChildren(string entityName, string key, object entity, 
			IEntityDifferenceDetector differenceDetector) 
			: base(entityName, key, entity, differenceDetector)
		{
		}
		public IdentityEntitySourceWithChildren(string entityName, string key, object entity) 
			: base(entityName, key, entity)
		{
		}

		public IdentityEntitySourceWithChildren(string entityName, string key, object entity, 
			IEntitySimilarityDetector similarityDetector) 
			: base(entityName, key, entity, similarityDetector)
		{
		}

		public IdentityEntitySourceWithChildren(string entityName, string key, object entity, 
			IEntityDifferenceDetector differenceDetector = null, 
			IEntitySimilarityDetector similarityDetector = null) 
			: base(entityName, key, entity, differenceDetector, similarityDetector)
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

		public override void CopyFrom(IEntitySource other)
		{
			base.CopyFrom(other);
			IEntitySourceWithChildren otherTyped = other as IEntitySourceWithChildren;
			if (otherTyped != null)
			{
				foreach (IEntitySource child in otherTyped.ChildrenEntitySources)
					ChildrenEntitySources.Add((IEntitySource)child.Clone());
			}
		}

		public override string ToString()
		{
			string result = base.ToString() + " Children: ";
			result += _childrenEntitySources != null ? _childrenEntitySources.Count.ToString() : "0";
			return result;
		}
	}
}
