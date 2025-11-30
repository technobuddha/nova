using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// Reads the Text property value from the PromptList type.
	/// </summary>
	public class PromptListValueReader : IValueReader
	{
		/// <summary>
		/// Get the value from the entity.
		/// </summary>
		/// <param name="originalValue">The value already retrieved from
		/// the property on the entity.</param>
		/// <param name="entity">The entity that contained the property.</param>
		/// <param name="propertyName">The property name associated with the value.</param>
		/// <returns></returns>
		public object GetValue(object originalValue, object entity, string propertyName)
		{
			if (originalValue != null)
				if (originalValue is PromptList)
				{
					return ((PromptList)originalValue).Text;
				}
				else
					throw new ArgumentException("The value must be PromptList.");
			return null;
		}

		/// <summary>
		/// The result type is string.
		/// </summary>
		public bool ResultType(out Type type)
		{
			type = typeof(string);
			return true;
		}

	}
}
