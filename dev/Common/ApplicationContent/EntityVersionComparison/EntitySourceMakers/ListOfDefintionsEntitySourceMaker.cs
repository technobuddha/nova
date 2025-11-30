using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
#if true
    /// <summary>
    /// EntitySourceMaker for the list of Definitions.
    /// 
    /// </summary>
    /// <remarks>
    /// <para>It represents a single node that contains tree nodes that host the definitions.
    /// It can be used to display a root called "Definitions" in a list. Drill down
    /// into its children for a tree.</para>
    /// <para>This is not registered in the factory because it is associated with a List of object,
    /// not a class that can be tagged with the EntitySourceMakerAttribute.</para>
    /// </remarks>
    public class ListOfDefinitionsEntitySourceMaker : BaseEntitySourceMaker
	{
		public override IEntitySource Create(Type entityType, object entity, IEntitySourceMakerFactory factory)
		{
			IList<Definition> definitions = this.Sort(entity as IList<Definition>);
			ListOfDefinitionsTreeNodeContainer container = new ListOfDefinitionsTreeNodeContainer(definitions);
			IEntitySource containerEntitySource = base.Create(typeof(ListOfDefinitionsTreeNodeContainer), container, factory);
			containerEntitySource.FriendlyName = "Definitions";
			foreach (Definition definition in definitions)
			{
				IEntitySource definitionEntitySource = factory.CreateEntitySource(definition.GetType(), definition);
				((IEntitySourceWithChildren)containerEntitySource).ChildrenEntitySources.Add(definitionEntitySource);
			}
			return containerEntitySource;
		}

		protected virtual IList<Definition> Sort(IList<Definition> original)
		{
			List<Definition> sorted = new List<Definition>(original);
			sorted.Sort(new DefinitionsComparer());
			return sorted;
		}
		protected override IIdentityEntitySource CreateIdentityEntitySource(Type entityType, string key, object entity, IEntityDifferenceDetector entityDifferenceDetector, IEntitySimilarityDetector entitySimilarityDetector, IEntitySourceMakerFactory factory)
		{
			return new IdentityEntitySourceWithChildren(entityType.Name, key, entity, entityDifferenceDetector, entitySimilarityDetector);
		}

		public override bool SupportsType(Type entityType)
		{
			return true;
		}

		public override bool TryGetKey(object entity, out string key)
		{
			key = "DefinitionKey";
			return true;
		}

		protected override IEntityDifferenceDetector GetEntityDifferenceDetector(Type entityType, object entity)
		{
			return new EntityDifferenceDetector();	// not really used since this class has no properties
		}

		protected override IEntitySimilarityDetector GetEntitySimilarityDetector(Type entityType, object entity)
		{
			return new EntitySimilarityDetector();	// not really used since this class has no properties
		}

		protected override void PopulateDetectorsWithProperties(Type entityType, object entity, IEntityDifferenceDetector entityDifferenceDetector, IEntitySimilarityDetector entitySimilarityDetector, IEntitySourceMakerFactory factory)
		{
		}
	}

	/// <summary>
	/// For sorting Definitions by name, case insensitive.
	/// </summary>
	class DefinitionsComparer : IComparer<Definition>
	{

		public int Compare(Definition x, Definition y)
		{
			return String.Compare(x.Name, y.Name, true);
		}
	}

#else
	/// <summary>
	/// EntitySourceMaker for the list of Definitions.
	/// It represents a single node that contains tree nodes that host the definitions.
	/// It can be used to display a root called "Definitions" in a list. Drill down
	/// into its children for a tree.
	/// </summary>
	public class ListOfDefinitionsEntitySourceMaker : BaseContainerTreeNodePropertiesAttributeSuppliedEntitySourceMaker
	{
		protected override void SupplyTreeNodeContainers(object entity, List<ITreeNodeContainer> list)
		{
			IList<Definition> definitions = entity as IList<Definition>;
			if (definitions != null)
			{
				list.Add(new ListOfDefinitionsTreeNodeContainer(definitions));
			}
			
		}
		protected override EntityConfiguration CreateEntityConfigurationIfSupported(Type entityType)
		{
			EntityConfiguration configuration = CreateEntityConfiguration(entityType);
			configuration.DifferenceDetector = new EntityDifferenceDetector();
			configuration.SimilarityDetector = new EntitySimilarityDetector();
			configuration.KeyRetrievalHandler = (definition) => ((Definition)definition).ID.ToString();
			configuration.EnumerateChildEntitiesHandler = (EntityConfiguration configuration1, object entity, IEntitySourceMakerFactory factory) => entity as IList<Definition>;
			AttachChildrenEntitySourceMakerHandler(configuration);

			return configuration;
		}

		/// <summary>
		/// Gets the list from the IChildContainer objects that are supplied
		/// by overridding SupplyChildContainers.
		/// </summary>
		/// <param name="configuration"></param>
		/// <param name="entity"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected virtual IEnumerable EnumerateThroughDefinitions(
			EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory)
		{
			return entity as IList<Definition>;
		}



	}
#endif

	/// <summary>
	/// A new entity that represents a list of Definitions for the benefit of the TreeDifferenceAlgorithm.
	/// It simply has a name - "Definitions" - and a list of children - the actual Definitions -
	/// that are processed by the tree algorithm.
	/// </summary>
	[DifferenceDetector]
	[SimilarityDetector]
	public class ListOfDefinitionsTreeNodeContainer : TreeNodeContainer<Definition>
	{
		public ListOfDefinitionsTreeNodeContainer(IList<Definition> children) :
			base("Definitions", children, null, null)
		{
		}

	}
}
