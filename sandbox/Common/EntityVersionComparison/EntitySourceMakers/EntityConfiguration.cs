using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{

	/// <summary>
	/// One way to get the key from an entity.
	/// </summary>
	/// <param name="entity"></param>
	/// <returns></returns>
	public delegate string KeyRetrievalHandler(object entity);

	/// <summary>
	/// Gets the list of EntitySource objects representing the children.
	/// </summary>
	/// <remarks>
	/// <para>Associated with parent EntitySources that implement
	/// IEntitySourceWithChildren.</para>
	/// <para>This function should request the actual child entities,
	/// usually using a EnumerateChildEntitiesHandler function, and use the factory
	/// to create and then make the EntitySource for the child.</para>
	/// </remarks>
	/// <param name="configuration">The entity configuration containing this function.</param>
	/// <param name="entity">The entity associated with the children</param>
	/// <param name="factory">The EntitySourceMakerFactory used to 
	/// get an EntitySourceMaker whose Create method creates the EntitySource
	/// for the child.</param>
	/// <returns></returns>
	public delegate IEnumerable<IEntitySource> ChildrenEntitySourceMakerHandler(
		EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory);

	/// <summary>
	/// Gets an IEnumerable representing the children of the entity.
	/// </summary>
	/// <param name="configuration">The entity configuration containing this function.</param>
	/// <param name="entity">The entity associated with the children</param>
	/// <param name="factory">The EntitySourceMakerFactory used to 
	/// get an EntitySourceMaker whose Create method creates the EntitySource
	/// for the child.</param>
	/// <returns>An IEnumerable</returns>
	public delegate IEnumerable EnumerateChildEntitiesHandler(
		EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory);


	/// <summary>
	/// Details of an entity type.
	/// </summary>
	public class EntityConfiguration
	{
		/// <summary>
		/// Constructor.
		/// </summary>
		/// <param name="entityType">The entity type. It will match to subclasses too.</param>
		/// <param name="differenceDetector">Difference detector or null if not used.</param>
		/// <param name="similarityDetector">Similarity detector or null if not used.</param>
		/// <param name="keyRetrievalHandler">Function to get the key from an entity.</param>
		/// <param name="childrenEntitySourceMakerHandler">
		/// Function to get the child entity sources from an entity.</param>
		/// <param name="enumerateChildEntitiesHandler">Function to get an
		/// IEnumerable of child entities used by a ChildrenEntitySourceMakerHandler.</param>
		public EntityConfiguration(Type entityType, 
			IEntityDifferenceDetector differenceDetector = null,
			IEntitySimilarityDetector similarityDetector = null, 
			KeyRetrievalHandler keyRetrievalHandler = null,
			ChildrenEntitySourceMakerHandler childrenEntitySourceMakerHandler = null,
			EnumerateChildEntitiesHandler enumerateChildEntitiesHandler = null)
		{
			if (entityType == null)
				throw new ArgumentNullException(nameof(entityType));

			EntityType = entityType;
			DifferenceDetector = differenceDetector;
			SimilarityDetector = similarityDetector;
			KeyRetrievalHandler = keyRetrievalHandler;
			ChildrenEntitySourceMakerHandler = childrenEntitySourceMakerHandler;
			EnumerateChildEntitiesHandler = enumerateChildEntitiesHandler;
		}

		/// <summary>
		/// The entity type. It will match to subclasses too.
		/// </summary>
		public Type EntityType { get; private set; }

		/// <summary>
		/// The difference detector, which can be null.
		/// </summary>
		public IEntityDifferenceDetector DifferenceDetector { get; set; }

		/// <summary>
		/// The similarity detector, which can be null.
		/// </summary>
		public IEntitySimilarityDetector SimilarityDetector { get; set; }

		/// <summary>
		/// Function to get the key from an entity.
		/// </summary>
		/// <remarks>
		/// <para>If you retrieve the key from a property on the entity,
		/// call CreateKeyRetrievalHandlerForProperty to set this up.</para>
		/// </remarks>
		public KeyRetrievalHandler KeyRetrievalHandler { get; set; }

		/// <summary>
		/// A function that gets the list of EntitySource objects representing the children.
		/// </summary>
		/// <remarks>
		/// <para>Associated with parent EntitySources that implement
		/// IEntitySourceWithChildren.</para>
		/// <para>If you use EnumerateChildEntitiesHandler, you can set this up
		/// using BaseRegisteredEntitySourceMaker.AttachChildrenEntitySourceMakerHandler.</para>
		/// </remarks>
		public ChildrenEntitySourceMakerHandler ChildrenEntitySourceMakerHandler { get; set; }

		/// <summary>
		/// Function that gets an IEnumerable representing the children of the entity.
		/// </summary>
		/// <remarks>
		/// <para>Associated with parent EntitySources that implement
		/// IEntitySourceWithChildren.</para>
		/// <para>This function is usually used in conjunction with 
		/// ChildrenEntitySourceMakerHandler to provide it with the children
		/// for which it makes EntitySources.</para>
		/// </remarks>
		public EnumerateChildEntitiesHandler EnumerateChildEntitiesHandler { get; set; }

		/// <summary>
		/// Establishes the KeyRetrievalHandler that gets data from a property
		/// on the entity.
		/// </summary>
		/// <remarks>
		/// <para>It converts the original property value to a string using ToString.
		/// If you need to modify that, override KeyToString.</para>
		/// </remarks>
		/// <param name="propertyName"></param>
		public void CreateKeyRetrievalHandlerForProperty(string propertyName)
		{
			_propertyInfoForKey = EntityType.GetProperty(propertyName, BindingFlags.Instance | BindingFlags.Public);
			if (_propertyInfoForKey == null)
				throw new ArgumentException($"Could not found property [{propertyName}] on the entity [{EntityType.Name}].");
			KeyRetrievalHandler = (entity) =>
			{
				// NOVA-2183 - use the 4.0 version
				//var val = _propertyInfoForKey.GetValue(entity);
				var val = _propertyInfoForKey.GetValue(entity, null);
				return val != null ? KeyToString(val) : null;
			};

		}
		private PropertyInfo _propertyInfoForKey;

		/// <summary>
		/// Used by CreateKeyRetrievalHandlerForProperty when it has a non-null
		/// value for the key to make that key into a string.
		/// </summary>
		/// <remarks>
		/// <para>By default, it uses ToString. However, you can override
		/// this to supply another conversion.</para>
		/// </remarks>
		/// <param name="keyVal">Non-null value of the key.</param>
		/// <returns></returns>
		protected virtual string KeyToString(object keyVal)
		{
			return keyVal.ToString();
		}

		/// <summary>
		/// Utility for creating an EnumerateChildEntitiesHandler.
		/// Creates the handler to get data from the PropertyInfo supplied.
		/// </summary>
		/// <param name="entityType"></param>
		/// <returns></returns>
		public static EnumerateChildEntitiesHandler CreateEnumerateChildEntitiesHandlerForOneProperty(
			Type entityType, PropertyInfo pi)
		{
			// NOVA-2183 - USE THE 4.0 VERSION
			return new EnumerateChildEntitiesHandler((configuration, entity, factory) =>
				(IEnumerable)pi.GetValue(entity, null));
				//(IEnumerable)pi.GetValue(entity));
		}


	}
}
