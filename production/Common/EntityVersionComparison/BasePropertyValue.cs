using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// Holds a property's name and has the abilty to get its value.
	/// </summary>
	public class BasePropertyValue : IPropertyValue
	{

		public BasePropertyValue(string name, object value) 
		{
			if (String.IsNullOrEmpty(name))
				throw new ArgumentNullException(nameof(name));
			_propertyName = name;
			_value = value;
			_usingValue = true;
		}

		public BasePropertyValue(Type entityType, string name)
		{
			if (entityType == null)
				throw new ArgumentNullException(nameof(entityType));
			if (String.IsNullOrEmpty(name))
				throw new ArgumentNullException(nameof(name));

			_propertyInfo = entityType.GetProperty(name, BindingFlags.Public | BindingFlags.Instance);
			if (_propertyInfo == null)
				throw new ArgumentException($"Cannot find a property named [{name}] on entity [{entityType.Name}]");

			_propertyName = name;
		}

		/// <summary>
		/// PropertyDescriptor gets the value. By using a PropertyDescriptor,
		/// the value can be customized.
		/// </summary>
		/// <param name="propertyDescriptor"></param>
		public BasePropertyValue(PropertyDescriptor propertyDescriptor)
		{
			if (propertyDescriptor == null)
				throw new ArgumentNullException(nameof(propertyDescriptor));

			_propertyName = propertyDescriptor.Name;
			_propertyDescriptor = propertyDescriptor;
		}

		/// <summary>
		/// Supplies a value to GetValue that was predefined.
		/// </summary>
		private object _value;
		private bool _usingValue = false;

		/// <summary>
		/// Used to get data from an entity.
		/// </summary>
		protected PropertyInfo _propertyInfo;

		/// <summary>
		/// Overrides the _propertyInfo as a way to get a value from a property.
		/// Allows the user to create a custom retrieval of the type.
		/// </summary>
		protected PropertyDescriptor _propertyDescriptor;

		/// <summary>
		/// The property name.
		/// </summary>
		private string _propertyName;

		/// <summary>
		/// The property Name
		/// </summary>
		/// <returns></returns>
		public virtual string GetName()
		{
			return _propertyName;
		}

		/// <summary>
		/// The property Value
		/// </summary>
		/// <param name="entity"></param>
		/// <returns></returns>
		public virtual object GetValue(object entity)
		{
			if (_usingValue)
				return _value;
			if (_propertyDescriptor != null)
				return _propertyDescriptor.GetValue(entity);
			// NOVA-2183 USE THE 4.0 VERSION
			//return _propertyInfo.GetValue(entity);
			return _propertyInfo.GetValue(entity, null);
		}
	}
}
