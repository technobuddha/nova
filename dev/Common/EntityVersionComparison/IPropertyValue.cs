using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison
{
	/// <summary>
	/// Provides the name and value of a property.
	/// </summary>
	public interface IPropertyValue
	{
		/// <summary>
		/// The property Name
		/// </summary>
		/// <returns></returns>
		string GetName();

		/// <summary>
		/// Gets the property's value.
		/// </summary>
		/// <param name="entity"></param>
		/// <returns></returns>
		object GetValue(object entity);

	}
}
