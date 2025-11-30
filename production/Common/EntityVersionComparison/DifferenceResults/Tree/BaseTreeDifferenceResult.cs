using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Base class for describing the differences between two versions of 
	/// a tree. It's primary task is to describe the results of a
	/// difference algorithm that has supplied it with additions, deletions, and movements
	/// of entities in the tree.
	/// </summary>
	abstract public class BaseTreeDifferenceResult : BaseDifferenceResult
	{
		public BaseTreeDifferenceResult(IEntityDifferenceResult entityDifferenceResult,
			string parentKey)
		{
			EntityDifferenceResult = entityDifferenceResult;
			ParentKey = parentKey;
		}

		/// <summary>
		/// The key to a parent list. If top level, this is null.
		/// </summary>
		public string ParentKey { get; private set; }

		/// <summary>
		/// The difference results associated with this entity.
		/// </summary>
		/// <remarks>
		/// <para>All properties with available data should always
		/// be included, not just those with changes. That way,
		/// the UI can determine if it shows just changes or has
		/// the remaining data for context.</para>
		/// <para>"Available data" means properties that are exposed to the user
		/// given the current state of other properties. For example,
		/// Transfer has a TransferType which selects a subset of the available properties
		/// on the TransferType. In that case "available data" are that subset.</para>
		/// </remarks>
		[JsonProperty]
		public IEntityDifferenceResult EntityDifferenceResult { get; private set; }

		/// <summary>
		/// Tree changes are not changes to entities.
		/// </summary>
		/// <returns></returns>
		protected override bool HasPropertyChangesToItself()
		{
			return false;
		}

		protected override bool CheckForChildrenWithPropertyChanges()
		{
			if (EntityDifferenceResult != null)
				return EntityDifferenceResult.HasPropertyChanges;
			return false;
		}

		public override string ToString()
		{
			string temp = Type + ": " + EntityDifferenceResult.ToString();
			if (ParentKey != null)
				temp += " ParentKey: " + ParentKey;
			return temp;
		}
	}

}
