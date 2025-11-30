using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.Factories
{
	/// <summary>
	/// A factory that maps one type to another.
	/// </summary>
	/// <remarks>
	/// <para>Helps keep a list of types to use
	/// based on another type.</para>
	/// </remarks>
	abstract public class BaseTypeMapFactory : ITypeMapFactory
	{
		/// <summary>
		/// Contains the map between two types. The bool indicates
		/// if GetMap supports subclass matching.
		/// </summary>
		private Dictionary<Type, Tuple<Type, bool>> _map;

		/// <summary>
		/// Used to check that the destination type is valid.
		/// </summary>
		/// <param name="destinationType"></param>
		/// <returns></returns>
		protected abstract bool IsValidDestinationType(Type destinationType);

		/// <summary>
		/// When true, GetMappedType will find a match when the sourceType
		/// is a subclass of one that is registered.
		/// </summary>
		/// <value>
		/// <para>It defaults to false.</para>
		/// </value>
		public bool SupportsSubclasses { get; set; }

		/// <summary>
		/// Retrieves the current map
		/// </summary>
		/// <returns></returns>
		protected Dictionary<Type, Tuple<Type, bool>> GetMap()
		{
			if (_map == null)
			{
				_map = new Dictionary<Type, Tuple<Type, bool>>();
				PrepopulateMap(_map);
			}
			return _map;
		}

		/// <summary>
		/// Gets the mapped type based on the type supplied.
		/// </summary>
		/// <param name="sourceType">Will alway exactly match the type.
		/// If SupportsSubclasses, it can match this as a subclass of the
		/// source type</param>
		/// <returns>The mapped type or null if no mapping exists.</returns>
		public virtual Type GetMappedType(Type sourceType, bool throwWhenNotFound = false)
		{
			Tuple<Type, bool> ddType = null;
			var map = GetMap();
			if (map.TryGetValue(sourceType, out ddType))
			{
				return ddType.Item1;
			}
			foreach (var item in map)
				if (item.Value.Item2 &&
					item.Key.IsAssignableFrom(sourceType))
					return item.Value.Item1;
			if (throwWhenNotFound)
				throw new ArgumentException($"The type {sourceType.Name} is not registered with {this.GetType().Name}.");
			return null;
		}

		/// <summary>
		/// Adds to the map or if exists, replaces the mapping.
		/// </summary>
		/// <param name="sourceType">The source type</param>
		/// <param name="mappedType">The type to map it.</param>
		/// <param name="supportsSubclasses">When true, the source type will
		/// match to subclasses. If omitted, this defaults to false.</param>
		public void Map(Type sourceType, Type mappedType, bool supportsSubclasses = false)
		{
			if (!IsValidDestinationType(mappedType))
				throw new ArgumentException($"[{mappedType.Name} is not supported.");
			GetMap()[sourceType] = new Tuple<Type, bool>(mappedType, supportsSubclasses);
		}

		/// <summary>
		/// Removes a mapped type.
		/// </summary>
		/// <param name="sourceType"></param>
		public void Unmap(Type sourceType)
		{
			if (_map != null)
				_map.Remove(sourceType);
		}

		/// <summary>
		/// Determines if the source type is mapped.
		/// </summary>
		/// <param name="sourceType"></param>
		/// <returns>True when mapped.</returns>
		public bool IsMapped(Type sourceType)
		{
			Tuple<Type, bool> temp;
			return GetMap().TryGetValue(sourceType, out temp);
		}

		/// <summary>
		/// Populates the map. Usually used for default mappings
		/// </summary>
		/// <param name="map"></param>
		protected virtual void PrepopulateMap(Dictionary<Type, Tuple<Type, bool>> map)
		{
		}
	}
}
