using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Identifies a deletion made to the list.
	/// </summary>
	public class DeletionTreeDifferenceResult : BaseTreeDifferenceResult
	{
		public DeletionTreeDifferenceResult(IEntityDifferenceResult entity,
			string parentKey) : base(entity, parentKey)
		{
		}

		public override string Type
		{
			get
			{
				return "TreeNode.Deletion";
			}
		}

		protected override bool HasPropertyChangesToItself()
		{
			return true;
		}

	}
}
