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
	/// Represents a single entity,
	/// including its difference and similarity detectors.
	/// </summary>
	abstract public class BaseEntitySource : IEntitySource, ICloneable
	{
		/// <summary>
		/// 
		/// </summary>
		/// <param name="entityName"></param>
		/// <param name="entity">Null is permitted</param>
		/// <param name="differenceDetector"></param>
		/// <param name="similarityDetector"></param>
		public BaseEntitySource(string entityName, object entity, IEntityDifferenceDetector differenceDetector,
			IEntitySimilarityDetector similarityDetector)
		{
			if (String.IsNullOrEmpty(entityName))
				throw new ArgumentNullException(nameof(entityName));
			Entity = entity;
			EntityName = entityName;
			this.EntityDifferenceDetector = differenceDetector;
			this.EntitySimilarityDetector = similarityDetector;
		}

		/// <summary>
		/// 
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="entityName"></param>
		public BaseEntitySource(string entityName, object entity) 
			: this (entityName, entity, null, null)
		{
		}

		/// <summary>
		/// 
		/// </summary>
		/// <param name="entityName"></param>
		/// <param name="entity"></param>
		/// <param name="similarityDetector"></param>
		public BaseEntitySource(string entityName, object entity, IEntitySimilarityDetector similarityDetector) 
			: this (entityName, entity, null, similarityDetector)
		{
		}

		/// <summary>
		/// 
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="differenceDetector"></param>
		public BaseEntitySource(string entityName, object entity, IEntityDifferenceDetector differenceDetector)
			: this(entityName, entity, differenceDetector, null)
		{
		}

		/// <summary>
		/// The name of the entity type.
		/// </summary>
		public string EntityName { get; private set; }


		/// <summary>
		/// The actual entity instance. It is the source of values.
		/// </summary>
		public object Entity { get; private set; }

		/// <summary>
		/// An optional string that can be displayed to the user to recognize this specific record,
		/// such as in a list.
		/// </summary>
		public string FriendlyName { get; set; }

		/// <summary>
		/// The EntityDifferenceDetector that does the actual work.
		/// </summary>
		public IEntityDifferenceDetector EntityDifferenceDetector { get; private set; }

		/// <summary>
		/// EntitySimilarityDetector. Can be null.
		/// </summary>
		public IEntitySimilarityDetector EntitySimilarityDetector { get; private set; }

		/// <summary>
		/// Populates one or both Detectors
		/// </summary>
		/// <param name="propertyName"></param>
		/// <param name="value"></param>
		/// <param name="differenceDetector"></param>
		/// <param name="similarityDetector"></param>
		public void AddProperty(string propertyName, object value, 
			IDifferenceDetector differenceDetector, IValueSimilarityDetector similarityDetector)
		{
			if (differenceDetector != null)
			{
				if (EntityDifferenceDetector == null)
				{
					EntityDifferenceDetector = new EntityDifferenceDetector();
				}
				PropertyDifferenceSource differenceSource = new PropertyDifferenceSource(
					propertyName, value, differenceDetector);
				EntityDifferenceDetector.Properties.Add(differenceSource);
			}
			if (similarityDetector != null)
			{
				if (EntitySimilarityDetector == null)
				{
#if true
					EntitySimilarityDetector = new EntitySimilarityDetector();
#else
					EntitySimilarityDetector = new EntitySimilarityDetector(this.EntityName);
#endif
				}
				PropertySimilaritySource similaritySource = 
					new PropertySimilaritySource(propertyName, value, similarityDetector);
				EntitySimilarityDetector.Properties.Add(similaritySource);
			}
		}
		/// <summary>
		/// Populates the DifferenceDetector
		/// </summary>
		/// <param name="propertyName"></param>
		/// <param name="value"></param>
		/// <param name="differenceDetector"></param>
		/// <param name="similarityDetector"></param>
		public void AddProperty(string propertyName, object value, 
			IDifferenceDetector differenceDetector)
		{
			AddProperty(propertyName, value, differenceDetector, null);
		}
		/// <summary>
		/// Populates one or both Detectors
		/// </summary>
		/// <param name="propertyName"></param>
		/// <param name="value"></param>
		/// <param name="differenceDetector"></param>
		/// <param name="similarityDetector"></param>
		public void AddProperty(string propertyName, object value, 
			IValueSimilarityDetector similarityDetector)
		{
			AddProperty(propertyName, value, (IDifferenceDetector)null, similarityDetector);
		}

		/// <summary>
		/// Creates a clone of the node and any children.
		/// </summary>
		public virtual object Clone()
		{
			BaseEntitySource newItem = (BaseEntitySource)Activator.CreateInstance(
				this.GetType(), this.EntityName, this.Entity);
			newItem.EntityDifferenceDetector = this.EntityDifferenceDetector;
			newItem.EntitySimilarityDetector = this.EntitySimilarityDetector;
			newItem.CopyFrom(this);
			return newItem;
		}

		/// <summary>
		/// Adds the fields from the other node, cloning where needed.
		/// </summary>
		/// <remarks>
		/// <para>It does not clone the Entities themselves. It only
		/// clones lists of Nodes.</para>
		/// </remarks>
		/// <param name="other"></param>
		public virtual void CopyFrom(IEntitySource other)
		{
			Entity = other.Entity;
			FriendlyName = other.FriendlyName;
			//!!MAY NEED TO CLONE Detectors
			EntityDifferenceDetector = other.EntityDifferenceDetector;
			EntitySimilarityDetector = other.EntitySimilarityDetector;
		}
		public override string ToString()
		{
			return this.EntityName;
		}

	}
}
