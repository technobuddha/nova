using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Identifies an addition made to the list.
	/// </summary>
	public class AdditionTreeDifferenceResult : BaseTreeDifferenceResult
	{
		public AdditionTreeDifferenceResult(IEntityDifferenceResult entity,
			string parentKey) : base(entity, parentKey)
		{
		}

		public override string Type
		{
			get
			{
				return "TreeNode.Addition";
			}
		}

		protected override bool HasPropertyChangesToItself()
		{
			return true;
		}
	}
}
