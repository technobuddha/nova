using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// For values of type List of String. This creates a single
	/// string, by combining all strings, separated by linefeeds.
	/// </summary>
	public class CombineListOfStringValueReader : IValueReader
	{
		public object GetValue(object originalValue, object entity, string propertyName)
		{
			if (originalValue is List<string>)
			{
				StringBuilder sb = new StringBuilder();
				foreach (var line in (List<string>)originalValue)
				{
					if (sb.Length > 0)
						sb.AppendLine();
					sb.Append(line);
				}
				return sb.ToString();
			}
			else
				throw new ArgumentException("Value must be List<string>.");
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
