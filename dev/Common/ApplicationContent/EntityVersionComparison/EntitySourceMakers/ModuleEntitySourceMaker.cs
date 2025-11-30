using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
    /// <summary>
    /// EntitySourceMaker for Module.
    /// Modules can have multiple lists of children. Most of the time the children
    /// are a list of ModuleComponents, and an associated name.
    /// This creates a containing object for each list of components
    /// and returns it as a single child for creating child EntitySources.
    /// </summary>
    public class ModuleEntitySourceMaker : BaseContainerTreeNodePropertiesAttributeSuppliedEntitySourceMaker
	{
		public const string ContentViewContainerName = "Content View";
		public const string DefaultLanguage = "en";


		protected override IIdentityEntitySource CreateIdentityEntitySource(Type entityType, string key, object entity, IEntityDifferenceDetector entityDifferenceDetector, IEntitySimilarityDetector entitySimilarityDetector, IEntitySourceMakerFactory factory)
		{
			IIdentityEntitySource result = base.CreateIdentityEntitySource(entityType, key, entity, entityDifferenceDetector, entitySimilarityDetector, factory);
			((IEntitySource)result).FriendlyName = ((Module)entity).Name;
			return result;
		}
		protected override void SupplyTreeNodeContainers(object entity, List<ITreeNodeContainer> list)
		{
			Module module = entity as Module;
			if (module != null)
			{
				SupplyModuleChildContainers(module, list);
			}
		}

		/// <summary>
		/// Subclass to introduce ModuleChildContainers.
		/// </summary>
		/// <param name="list"></param>
		protected virtual void SupplyModuleChildContainers(Module module,
			List<ITreeNodeContainer> list)
		{
		}

		/// <summary>
		/// Utility for module classes to convert their Dictionary of LanguageCode, List of ModuleComponents.
		/// Each entry in the dictionary becomes a ModuleChildContainer.
		/// Its Identity is the language.
		/// </summary>
		/// <param name="module"></param>
		/// <param name="components"></param>
		/// <param name="list"></param>
		protected void LanguageComponentsToList(Module module, string containerName,
			Dictionary<LanguageCode, List<ModuleComponent>> components, 
			List<ITreeNodeContainer> list)
		{
			if (components.Count == 0)
			{
				list.Add(new ModuleTreeNodeContainer(module, containerName, DefaultLanguage, new List<ModuleComponent>()));
			}
			foreach (var item in components)
			{
				list.Add(new ModuleTreeNodeContainer(module, containerName, item.Key, item.Value));
			}
		}

	}

	/// <summary>
	/// Wrapper around a list of module components with a unique, user friendly
	/// name that may include the language code.
	/// </summary>
	[DifferenceDetector]
	[SimilarityDetector]
	[EntitySourceMaker(typeof(ModuleTreeNodeContainerEntitySourceMaker))]
	public class ModuleTreeNodeContainer : TreeNodeContainer<ModuleComponent>
	{
		public ModuleTreeNodeContainer(Module module, string containerName, string language, List<ModuleComponent> children) :
			base(CreateIdentity(module, containerName, language), children, 
				module.GetType().Name, module.ModuleId.ToString())
		{
			ModuleName = module.Name;
			ModuleId = module.ModuleId.ToString();
			ContainerName = containerName;
			Language = language;
		}

		/// <summary>
		/// Template generates the value used as the Key.
		/// </summary>
		/// <param name="parentEntityName">The entity name of the parent to this TreeContainerNode.</param>
		/// <param name="parentKey">That parent's key.</param>
		/// <param name="identity">A unique and user friendly name specific to this instance
		/// of TreeNodeContainer so each child TreeNodeContainer can be identified.</param>
		/// <returns></returns>
		public static string CreateKey(Module module, string identity)
		{
			return TreeNodeContainer<object>.CreateKey(module.GetType().Name, module.ModuleId.ToString(), identity);
		}

		/// <summary>
		/// Creates elements that uniquely identify this module, and cannot be changed by the user.
		/// </summary>
		/// <param name="module"></param>
		/// <param name="containerName"></param>
		/// <param name="language"></param>
		/// <returns></returns>
		public static string CreateIdentity(Module module, string containerName, string language)
		{
			return (!String.IsNullOrEmpty(language) ? containerName + ":" + language : containerName);
		}
#if false
		/// <summary>
		/// Builds the identity from a name and language string.
		/// </summary>
		/// <param name="name"></param>
		/// <param name="language"></param>
		/// <param name="children"></param>
		public ModuleTreeNodeContainer(Module module, string name, string language, List<ModuleComponent> children,
			string parentEntityName, string parentKey)
			: base ((!String.IsNullOrEmpty(language) ? name + "_" + language : name), children, parentEntityName, parentKey)
		{
			ModuleName = module.Name;
		}
#endif
		[JsonProperty]
		public string ModuleName { get; set; }

		[JsonProperty]
		public string ModuleId { get; set; }

		/// <summary>
		/// Values like "Components", "End of Campaign" and "Answering Machine"
		/// </summary>
		[JsonProperty]
		public string ContainerName { get; set; }

		/// <summary>
		/// Language name
		/// </summary>
		[JsonProperty]
		public string Language { get; set; }

		public override bool Equals(TreeNodeContainer<ModuleComponent> other)
		{
			if (!base.Equals(other))
				return false;
			ModuleTreeNodeContainer otherTyped = other as ModuleTreeNodeContainer;
			if (otherTyped != null)
			{
				return ModuleName == otherTyped.ModuleName &&
					ModuleId == otherTyped.ModuleId &&
					ContainerName == otherTyped.ContainerName &&
					Language == otherTyped.Language;
			}
			else
				return false;
		}
	}

	public class ModuleTreeNodeContainerEntitySourceMaker : AttributeSuppliedEntitySourceMaker
	{
		protected override IIdentityEntitySource CreateIdentityEntitySource(Type entityType, string key, object entity, IEntityDifferenceDetector entityDifferenceDetector, IEntitySimilarityDetector entitySimilarityDetector, IEntitySourceMakerFactory factory)
		{
			IIdentityEntitySource result = base.CreateIdentityEntitySource(entityType, key, entity, entityDifferenceDetector, entitySimilarityDetector, factory);
			((IEntitySource)result).FriendlyName = ((ModuleTreeNodeContainer)entity).ModuleName;
			return result;
		}
	}
}
