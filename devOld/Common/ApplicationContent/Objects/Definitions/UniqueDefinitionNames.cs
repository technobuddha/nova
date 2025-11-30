using System;
using System.Collections;
using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	/// <summary>
	/// Allows creating a list of Definition names.
	/// </summary>
	public class UniqueDefinitionNames : IEnumerable<string>
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="application">The source of all existing Definition names.</param>
		/// <param name="lowerCaseNames"> When true, names are assigned to lowercase.</param>
		/// <param name="filter">When supplied, it determines if the Definition should be added.
		/// Function takes two parameters:
		/// * The definition instance
		/// * The object that hosts the definition name.
		/// It returns true if the definition can be added.</param>
		public UniqueDefinitionNames(Application application, bool lowerCaseNames = false, Func<Definition, object, bool> filter = null)
		{
			this.application = application;
			this.LowerCaseNames = lowerCaseNames;
			this.filter = filter;
		}
		/// <summary>
		/// When true, names are assigned to lowercase.
		/// </summary>
		public bool LowerCaseNames { get; private set; }

		/// <summary>
		/// When supplied, it determines if the Definition should be added.
		/// Function takes two parameters:
		/// * The definition instance
		/// * The object that hosts the definition name.
		/// It returns true if the definition can be added.
		/// </summary>
		private Func<Definition, object, bool> filter;

		/// <summary>
		/// The source of all existing Definition names.
		/// </summary>
		private Application application;

		private List<string> foundNames = new List<string>();

		public IEnumerator<string> GetEnumerator()
		{
			return foundNames.GetEnumerator();
		}

		IEnumerator IEnumerable.GetEnumerator()
		{
			return foundNames.GetEnumerator();
		}

		/// <summary>
		/// Adds only if its not a duplicate and it exists in the Application's Definitions list.
		/// Supports null or empty strings. Trims if needed.
		/// </summary>
		/// <param name="definitionName">Should be in normal case.</param>
		/// <param name="source">The object that contains the definition. Used by the filter.</param>
		/// <returns>When true, the item was added.</returns>
		public bool Add(string definitionName, object source)
		{
			if (String.IsNullOrWhiteSpace(definitionName))
				return false;
			definitionName = definitionName.ToLowerInvariant();
			Definition definition = null;
			if (application.Definitions.TryGetValue(definitionName, out definition))
			{
				return Add(definition, source);
			}
			return false;
		}

		/// <summary>
		/// Adds its name only if its not a duplicate.
		/// </summary>
		/// <remarks>
		/// When a definition itself contains a child definition name, that name is also processed and supported by the filter.
		/// If the definition is filtered out, that means its children are also filtered out.
		/// </remarks>
		/// <param name="definition"></param>
		/// <param name="source">The object that contains the definition. Used by the filter.</param>
		/// <returns>When true, the item was added.</returns>
		public bool Add(Definition definition, object source)
		{
			if (definition == null)
				return false;
			string definitionName = definition.Name;
			if (LowerCaseNames)
				definitionName = definitionName.ToLowerInvariant();
			if ((!foundNames.Contains(definitionName)) &&
				((filter == null) || filter(definition, source)))
			{
				foundNames.Add(definitionName);
				AddChildDefinitionNames(definition, source);
				return true;
			}
			return false;
		}

		protected void AddChildDefinitionNames(Definition definition, object source)
		{
			List<string> childNames = definition.GetChildDefinitionNames();
			if (childNames != null)
				foreach (var name in childNames)
					this.Add(name, source);
		}
	}
}
