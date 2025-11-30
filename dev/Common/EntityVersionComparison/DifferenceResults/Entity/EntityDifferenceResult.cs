using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Describes the differences between two versions of an entity.
	/// </summary>
	public class EntityDifferenceResult : BaseDifferenceResult, IEntityDifferenceResult
	{
		public EntityDifferenceResult(string entityName, string key, string friendlyName = null)
		{
			if (String.IsNullOrWhiteSpace(entityName))
				throw new ArgumentNullException(nameof(entityName));
			if (String.IsNullOrWhiteSpace(key))
				throw new ArgumentNullException(nameof(key));

			EntityName = entityName;
			Key = key;
			FriendlyName = friendlyName;
		}

		public override string Type
		{
			get
			{
				return "Entity." + EntityName;
			}
		}

		/// <summary>
		/// Entity name, used in the Type field output.
		/// </summary>
		[JsonProperty]
		public string EntityName { get; private set; }

		/// <summary>
		/// The unique key for the entity, in the form of a string.
		/// </summary>
		[JsonProperty]
		public string Key { get; private set; }

		/// <summary>
		/// An optional string that can be displayed to the user to recognize this specific record,
		/// such as in a list.
		/// </summary>
		[JsonProperty]
		public string FriendlyName { get; private set; }

		/// <summary>
		/// The difference results on individual properties of the Entity.
		/// </summary>
		/// <remarks>
		/// <para>All properties with available data should always
		/// be included, not just those with changes. That way,
		/// the UI can determine if it shows just changes or has
		/// the remaining data for context.</para>
		/// <para>When this entity is an addition, deletion, or "move from"
		/// in a list, there are changes to show on individual properties.</para>
		/// <para>When this is a "no change" or "move to" in a list,
		/// properties may have changes to show.</para>
		/// <para>"Available data" means properties that are exposed to the user
		/// given the current state of other properties. For example,
		/// Transfer has a TransferType which selects a subset of the available properties
		/// on the TransferType. In that case "available data" are that subset.</para>
		/// </remarks>
		[JsonProperty]
		public List<IDifferenceResult> PropertyDifferenceResults
		{
			get { return _propertyDifferenceResults; }
		}
		private List<IDifferenceResult> _propertyDifferenceResults = new List<IDifferenceResult>();

		/// <summary>
		/// Adds a property Difference Result.
		/// </summary>
		/// <param name="diffResult"></param>
		public void Add(IDifferenceResult diffResult)
		{
			_propertyDifferenceResults.Add(diffResult);
		}

		/// <summary>
		/// The entity itself never has changes. Its property list
		/// is the source of changes.
		/// </summary>
		/// <returns></returns>
		protected override bool HasPropertyChangesToItself()
		{
			return false;
		}

		/// <summary>
		/// Looks in PropertyDifferenceResults for changes.
		/// </summary>
		/// <returns></returns>
		protected override bool CheckForChildrenWithPropertyChanges()
		{
			foreach (IDifferenceResult differenceResult in PropertyDifferenceResults)
				if (differenceResult.HasPropertyChanges)
					return true;
			return false;
		}
		public override string ToString()
		{
			return Type + ":" + Key;
		}
	}

}
