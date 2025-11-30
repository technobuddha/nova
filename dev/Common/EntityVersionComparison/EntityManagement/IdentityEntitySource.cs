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
	/// Represents a single entity that has primary key and can be used in a tree,
	/// including its difference and similarity detectors.
	/// </summary>
	public class IdentityEntitySource : BaseEntitySource, IIdentityEntitySource
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="entityName">The name of the entity type.</param>
		/// <param name="key">The Key from the Entity.If you are using several entity types in the tree,
		/// ensure that each entity type provides a unique value here
		/// by including the entity name along with its key:
		/// [name].[key].</param>
		public IdentityEntitySource(string entityName, string key, object entity,
			IEntityDifferenceDetector differenceDetector,
			IEntitySimilarityDetector similarityDetector) : base (entityName, entity, differenceDetector, similarityDetector)
		{
			if (String.IsNullOrEmpty(key))
				throw new ArgumentNullException(nameof(key));
			Key = key;
		}
		public IdentityEntitySource(string entityName, string key, object entity) : 
			this (entityName, key, entity, (IEntityDifferenceDetector) null, (IEntitySimilarityDetector)null)
		{
		}

		public IdentityEntitySource(string entityName, string key, object entity,
			IEntityDifferenceDetector differenceDetector) : this (entityName, key, entity, differenceDetector, null)
		{
		}

		public IdentityEntitySource(string entityName, string key, object entity,
			IEntitySimilarityDetector similarityDetector) : this (entityName, key, entity, null, similarityDetector)
		{
		}

		/// <summary>
		/// The Key from the Entity. It is used to match entries
		/// within the original and revision lists.
		/// Its value must be unique within the list or tree.
		/// </summary>
		/// <remarks>
		/// <para>If you are using several entity types in the tree,
		/// ensure that each entity type provides a unique value here
		/// by including the entity name along with its key:
		/// [name].[key].</para>
		/// </remarks>
		public string Key { get; private set; }


		/// <summary>
		/// Creates a clone of the node and any children.
		/// </summary>
		public override object Clone()
		{
			IdentityEntitySource newItem = 
				(IdentityEntitySource)Activator.CreateInstance(this.GetType(), 
				this.EntityName, this.Key, this.Entity, this.EntityDifferenceDetector, this.EntitySimilarityDetector);
			newItem.CopyFrom(this);
			return newItem;
		}

		public override string ToString()
		{
			return $"{base.ToString()}:{this.Key}";
		}

	}
}
