using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System.Reflection;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty
{
	/// <summary>
	/// Framework for creating IEntityStateIncludesProperty classes.
	/// Override the Prepare method to register the map between a property's enumerated
	/// type and the property value.
	/// </summary>
	/// <remarks>
	/// <para>Generally used by Detectors to setup their IncludeProperty delegate.
	/// By having a separate class from the detectors, both Difference
	/// and SimilarityDetectors can have common code for IncludePropertyHandler.</para>
	/// <para>In the constructor of a Detector, use this code pattern.</para>
	/// <code>
	/// 	public MyDetector() : base()
	///	{
	///		_entityStateIncludesProperty = new MyEntityStateIncludesProperty();
	///		this.IncludePropertyHandler = (entitysource, diffsource) =>
	///			_entityStateIncludesProperty.IncludeProperty(entitysource, diffsource.GetName());
	///	}
	///	IEntityStateIncludesProperty _entityStateIncludesProperty;
	///
	///	~MyDetector()
	///	{
	///		_entityStateIncludesProperty = null;
	///	}
	///
	/// </code>
	/// <para>EntityDifferenceDetector and EntitySimilarityDetector classes
	/// let you supply your IEntityStateIncludesProperty class
	/// and it will set up IncludePropertyHandler for you.</para>
	/// </remarks>
	/// <typeparam name="TValueHolder">The type of the property that contains
	/// the value to map.</typeparam>
	/// <typeparam name="TEntity">The type of the entity whose properties 
	/// are being included.</typeparam>
	abstract public class BaseEntityStateIncludesProperty<TEntity, TValueHolder> : 
		IEntityStateIncludesProperty
	{
		public BaseEntityStateIncludesProperty()
		{
			_nameWithValuePropertyInfo = typeof(TEntity).GetProperty(GetPropertyNameWithValue());
			if (_nameWithValuePropertyInfo == null)
				throw new ArgumentException($"Property {GetPropertyNameWithValue()} does not exist in entity {typeof(TEntity).Name}.");
			_valueMap = new Dictionary<TValueHolder, List<string>>();

			Prepare();
		}

		/// <summary>
		/// Maps a value in the entity to a list of properties that it supports.
		/// Use Register in the Prepare method to populate it.
		/// </summary>
		private Dictionary<TValueHolder, List<string>> _valueMap;

		/// <summary>
		/// Gets the property name that contains the value in the entity
		/// used to map to other properties. This property's type must
		/// be compatible with the generic type T.
		/// </summary>
		/// <returns></returns>
		protected abstract string GetPropertyNameWithValue();

		protected virtual TValueHolder GetValue(TEntity entity)
		{
			// NOVA-2183 - USE THE 4.0 VERSION
			//return (TValueHolder) _nameWithValuePropertyInfo.GetValue(entity);
			return (TValueHolder)_nameWithValuePropertyInfo.GetValue(entity, null);
		}

		private PropertyInfo _nameWithValuePropertyInfo;

		/// <summary>
		/// Always includes the property containing the value.
		/// For anything else, they must be registered by the Prepare method.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="propertyName"></param>
		/// <returns>When true, the property name is included.
		/// When false, it is excluded.</returns>
		public virtual bool IncludeProperty(IEntitySource entitySource, string propertyName)
		{
			if (propertyName == GetPropertyNameWithValue())
				return true;
			TValueHolder value = GetValue((TEntity)entitySource.Entity);
			List<string> supportedPropertyNames = null;
			if (_valueMap.TryGetValue(value, out supportedPropertyNames))
				if (supportedPropertyNames.Contains(propertyName))
					return true;
			return false;
		}

		/// <summary>
		/// Override to register each map between a value and the property to include.
		/// </summary>
		protected abstract void Prepare();

		/// <summary>
		/// Maps one or more property names to a value.
		/// </summary>
		/// <param name="value"></param>
		/// <param name="propertyNames"></param>
		protected virtual void Register(TValueHolder value, params string[] propertyNames)
		{
			List<string> supportedPropertyNames;
			if (!_valueMap.TryGetValue(value, out supportedPropertyNames))
			{
				supportedPropertyNames = new List<string>();
				_valueMap.Add(value, supportedPropertyNames);
			}
			supportedPropertyNames.AddRange(propertyNames);	// may add duplicates, which is harmless.
		}
	}
}
