using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement
{
	public class NameFromModuleReferenceValueReader : IValueReader
	{
		/// <summary>
		/// Get the value from the entity.
		/// </summary>
		/// <param name="originalValue">The value already retrieved from
		/// the property on the entity.</param>
		/// <param name="entity">The entity that contained the property.</param>
		/// <param name="propertyName">The property name associated with the value.</param>
		/// <returns></returns>
		public virtual object GetValue(object originalValue, object entity, string propertyName)
		{
			if (originalValue != null)
				if (originalValue is IModuleReference)
				{
					IModuleReference moduleReference = (IModuleReference)originalValue;

				// this test is mostly for unit tests, which don't have a real Module record
					if (moduleReference.Name != null)
						return moduleReference.Name;
				// Live data must go through the Reference to resolve the Name property
					return moduleReference.Reference > 0 ? moduleReference.Name : String.Empty;
				}
				else
					throw new ArgumentException("The value must implement IModuleReference.");
			return String.Empty;	// ModuleAction.Target is sometimes null because its optional. We need to indicate that null is actually a blank module assignment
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
