using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// For values of type List of PromptList. This creates a single
	/// string, by combining all strings, separated by linefeeds.
	/// </summary>
	public class CombineListOfPromptListReader : IValueReader
	{
		public object GetValue(object originalValue, object entity, string propertyName)
		{
			if (originalValue is List<PromptList>)
			{
				StringBuilder sb = new StringBuilder();
				foreach (var promptList in (List<PromptList>)originalValue)
				{
					if (sb.Length > 0)
						sb.AppendLine();
					sb.Append(promptList.Display(null));
				}
				return sb.ToString();
			}
			else
				throw new ArgumentException("Value must be List<PromptList>.");
		}

		/// <summary>
		/// Result is type = string.
		/// </summary>
		/// <param name="type"></param>
		/// <returns></returns>
		public bool ResultType(out Type type)
		{
			type = typeof(string);
			return true;
		}
	}
}
