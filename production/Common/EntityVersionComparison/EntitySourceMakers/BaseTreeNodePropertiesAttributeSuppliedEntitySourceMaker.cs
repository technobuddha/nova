using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Collections;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// EntitySourceMaker for classes that have multiple child lists
	/// and each should be a child tree node under the main entity.
	/// </summary>
	/// <remarks>
	/// <para>This lets you refactor an entity to have a different representation
	/// in the tree of entities. Each child property that contains a list
	/// can become a full tree node under this entity and that new node holds the list.</para>
	/// <para>
	/// For example, class A has properties A_Children1 and A_Children2,
	/// which are each lists. With this class, you can make your tree 
	/// Class A above two tree nodes, "A_Children1" and "A_Children2". 
	/// Those tree nodes each contain their own list of children.</para>
	/// <para>The ChildrenForDifferenceTreeAttribute only works when the entity 
	/// has a single property with children. Once you have multiple, use this class
	/// instead of that attribute.</para>
	/// </remarks>
	public abstract class BaseTreeNodePropertiesAttributeSuppliedEntitySourceMaker : AttributeSuppliedEntitySourceMaker
	{

		protected override EntityConfiguration CreateEntityConfigurationIfSupported(Type entityType)
		{
			EntityConfiguration configuration = base.CreateEntityConfigurationIfSupported(entityType);

			configuration.EnumerateChildEntitiesHandler = EnumerateThroughTreeNodes;
			AttachChildrenEntitySourceMakerHandler(configuration);

			return configuration;
		}

		/// <summary>
		/// The enumerable should return a tree node object that holds
		/// a single list of children. That single list can be a property
		/// annotated with the ChildrenForDifferenceTreeAttribute if you like.
		/// </summary>
		/// <param name="configuration"></param>
		/// <param name="entity"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected abstract IEnumerable EnumerateThroughTreeNodes(
			EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory);

	}

}
