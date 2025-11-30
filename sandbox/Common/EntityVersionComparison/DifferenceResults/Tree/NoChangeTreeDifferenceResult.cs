using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Identifies an entity that has not been added, deleted or moved
	/// between two versions of a list.
	/// Its properties may have their own changes though.
	/// </summary>
	public class NoChangeTreeDifferenceResult : BaseTreeDifferenceResult
	{
		public NoChangeTreeDifferenceResult(IEntityDifferenceResult entity,
			string parentKey) : base(entity, parentKey)
		{
		}

		public override string Type
		{
			get
			{
				return "TreeNode.NoChange";
			}
		}

	}
}
