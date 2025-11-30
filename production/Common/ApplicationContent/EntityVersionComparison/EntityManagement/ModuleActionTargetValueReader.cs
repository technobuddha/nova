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
	public class ModuleActionTargetValueReader : NameFromModuleReferenceValueReader
	{
		/// <summary>
		/// Get the value from the entity.
		/// </summary>
		/// <param name="originalValue">The value already retrieved from
		/// the property on the entity.</param>
		/// <param name="entity">The entity that contained the property.</param>
		/// <param name="propertyName">The property name associated with the value.</param>
		/// <returns></returns>
		public override object GetValue(object originalValue, object entity, string propertyName)
		{
			string moduleName = (string)base.GetValue(originalValue, entity, propertyName);
			return (moduleName.Length == 0) ? "OFF" : $"Enable {moduleName}";
		}

	}
}
