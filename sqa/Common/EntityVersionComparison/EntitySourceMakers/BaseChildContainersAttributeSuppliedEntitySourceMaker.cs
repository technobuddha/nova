using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Collections;
using System.Linq;
using Newtonsoft.Json;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using LanguageCode = System.String;
using System.ComponentModel.DataAnnotations;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// EntitySourceMaker for classes that have multiple child lists, especially
	/// those where the lists do not have a containing object.
	/// Example: SpeechModule's Components property represents multiple child lists,
	/// based on language. Each needs a containing object.
	/// This class defines a containing object, represented by IChildContainer.
	/// </summary>
	public abstract class BaseContainerTreeNodePropertiesAttributeSuppliedEntitySourceMaker : BaseTreeNodePropertiesAttributeSuppliedEntitySourceMaker
	{
		/// <summary>
		/// Gets the list from the IChildContainer objects that are supplied
		/// by overridding SupplyChildContainers.
		/// </summary>
		/// <param name="configuration"></param>
		/// <param name="entity"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected override IEnumerable EnumerateThroughTreeNodes(
			EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory)
		{
			List<ITreeNodeContainer> list = new List<ITreeNodeContainer>();
			SupplyTreeNodeContainers(entity, list);
			foreach (var item in list)
				yield return item;
		}

		/// <summary>
		/// Subclass to populate the list with TreeNodeContainers.
		/// </summary>
		/// <param name="entity"></param>
		/// <param name="list"></param>
		protected abstract void SupplyTreeNodeContainers(object entity, List<ITreeNodeContainer> list);

	}

	/// <summary>
	/// Represents a tree node container which includes an identity name
	/// and a list of actual children for this tree node.
	/// </summary>
	public interface ITreeNodeContainer
	{
		/// <summary>
		/// Provides a name for the container.
		/// </summary>
		string Identity { get; }

		/// <summary>
		/// Returns the object containing the children.
		/// </summary>
		/// <returns></returns>
		IEnumerable GetChildren();
	}

	/// <summary>
	/// Implementation of ITreeNodeContainer. 
	/// Its Children property is exposed to the EntityVersionComparer
	/// as a source for children.
	/// </summary>
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization = MemberSerialization.OptIn)]
#pragma warning disable CS0659
	public class TreeNodeContainer<T> : ITreeNodeContainer, IEquatable<TreeNodeContainer<T>>
	{
		/// <summary>
		/// 
		/// </summary>
		/// <param name="identity">A unique name specific to this instance
		/// of TreeNodeContainer so each child TreeNodeContainer can be identified.</param>
		/// <param name="children"></param>
		/// <param name="parentEntityName">The entity name of the parent to this TreeContainerNode.</param>
		/// <param name="parentKey">That parent's key.</param>
		public TreeNodeContainer(string identity, IEnumerable<T> children, string parentEntityName, string parentKey)
		{
			_identity = identity;
			_children = children;
			Key = CreateKey(parentEntityName, parentKey, identity);
		}


		/// <summary>
		/// Template generates the value used as the Key.
		/// </summary>
		/// <param name="parentEntityName">The entity name of the parent to this TreeContainerNode.</param>
		/// <param name="parentKey">That parent's key.</param>
		/// <param name="identity">A unique and user friendly name specific to this instance
		/// of TreeNodeContainer so each child TreeNodeContainer can be identified.</param>
		/// <returns></returns>
		public static string CreateKey(string parentEntityName, string parentKey, string identity)
		{
			return $"{parentEntityName}:{parentKey}:{identity}";
		}

		[Key]
		[JsonProperty]
		public string Key { get; private set; }

		/// <summary>
		/// A unique and user friendly name.
		/// </summary>
		[JsonProperty]
		public string Identity
		{
			get { return _identity; }
		}
		private string _identity;

		[ChildrenForDifferenceTree]
		[JsonProperty]
		public IEnumerable<T> Children
		{
			get { return _children; }
		}
		private IEnumerable<T> _children;

		/// <summary>
		/// Returns the object containing the children.
		/// </summary>
		/// <returns></returns>
		IEnumerable ITreeNodeContainer.GetChildren()
		{
			return Children;
		}

		/// <summary>
		/// Adds a child to the Children enumeration,
		/// if that enumeration implements IList
		/// </summary>
		/// <param name="child"></param>
		public void AddChild(T child)
		{
			if (_children == null)
				_children = new List<T>();
			if (_children is IList<T>)
				((IList<T>)_children).Add(child);
			else
				throw new NotSupportedException("Children property's enumerable type does not support adding.");
		}

		public virtual bool Equals(TreeNodeContainer<T> other)
		{
			if (Key != other.Key || Identity != other.Identity)
				return false;
			if (_children == null && other.Children == null)
				return true;
			if (_children == null || other.Children == null)
				return false;
			return _children.Count() == other.Children.Count();
		}

		public override bool Equals(object obj)
		{
			if (obj is TreeNodeContainer<T>)
				return this.Equals((TreeNodeContainer<T>)obj);
			else
				return base.Equals(obj);
		}
	}

}
