using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Represents the differences found between the original 
	/// entity and its revision. This entity may have children entities.
	/// </summary>
	public class EntityWithChildrenDifferenceResult : EntityDifferenceResult
	{
		public EntityWithChildrenDifferenceResult(string entityName, string key, string friendlyName = null) 
			: base (entityName, key, friendlyName)
		{

		}

		/// <summary>
		/// Holds the changes found in child lists of entities
		/// associated with the entity in this instance.
		/// </summary>
		[JsonProperty]
		public List<BaseTreeDifferenceResult> ChildrenDifferenceResults
		{
			get
			{
				ResetHasChildrenWithPropertyChanges();
				if (_childrenDifferenceResults == null)
					_childrenDifferenceResults = new List<BaseTreeDifferenceResult>();
				return _childrenDifferenceResults;
			}
		}
		private List<BaseTreeDifferenceResult> _childrenDifferenceResults;

		protected override bool CheckForChildrenWithPropertyChanges()
		{
			if (base.CheckForChildrenWithPropertyChanges())
				return true;
			if (_childrenDifferenceResults != null)
			{
				foreach (BaseTreeDifferenceResult result in _childrenDifferenceResults)
					if (result.HasPropertyChanges)
						return true;
			}
			return false;
		}
	}
}
