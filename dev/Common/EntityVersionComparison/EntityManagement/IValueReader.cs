using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Provides a way to get a value from an entity. The value is
	/// always associated with a property name.
	/// This interface targets extending the default value retrieval
	/// which uses Reflection to get the value of the specified property.
	/// </summary>
	/// <remarks>
	/// <para>Sometimes the value used for comparisons are not the same
	/// as the value directly on the entity. For example, the property
	/// contains a child entity whose "Name" property must be used.
	/// You would implement GetValue to get that Name property.</para>
	/// </remarks>
	public interface IValueReader
	{
		/// <summary>
		/// Get the value from the entity.
		/// </summary>
		/// <param name="originalValue">The value already retrieved from
		/// the property on the entity.</param>
		/// <param name="entity">The entity that contained the property.</param>
		/// <param name="propertyName">The property name associated with the value.</param>
		/// <returns></returns>
		object GetValue(object originalValue, object entity, string propertyName);

		/// <summary>
		/// If the value has a specific type, return it here.
		/// </summary>
		/// <param name="type">The Type that will be returned by GetValue.</param>
		/// <returns>When true, it has a specific type and the parameter is
		/// assigned to that type.</returns>
		bool ResultType(out Type type);
	}
}
