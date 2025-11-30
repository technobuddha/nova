using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Identifies the destination of an moved entity.
	/// </summary>
	public class MoveToTreeDifferenceResult : AdditionTreeDifferenceResult
	{
		public MoveToTreeDifferenceResult(IEntityDifferenceResult entity, string parentKey, 
			string movementName) : base(entity, parentKey)
		{
			MovementName = movementName;
		}

		public override string Type
		{
			get
			{
				return "TreeNode.MoveTo";
			}
		}

		/// <summary>
		/// A string shown to the user that is used to find both origin
		/// and destination of a movement. Each movement gets a unique name,
		/// such as a single letter, in both of these objects.
		/// </summary>
		[JsonProperty]
		public string MovementName { get; private set; }

		protected override bool HasPropertyChangesToItself()
		{
			return true;
		}

	}
}
