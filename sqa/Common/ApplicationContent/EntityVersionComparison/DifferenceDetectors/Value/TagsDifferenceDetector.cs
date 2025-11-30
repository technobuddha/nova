using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceResults;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// For a Tags property, which is Dictionary of (string, string).
	/// </summary>
	/// <remarks>
	/// <para>The current implementation just creates a single string,
	/// with line feeds between rows, and " = " between name and value.</para>
	/// </remarks>
	public class TagsDifferenceDetector :FreeFormStringDifferenceDetector
	{
		protected override string CleanupValue(object value)
		{
			if (value is Dictionary<string, string>)
			{
				StringBuilder sb = new StringBuilder();
				bool needsSeparator = false;
				foreach (var item in (Dictionary<string, string>)value)
				{
					if (needsSeparator)
						sb.Append("; ");
					needsSeparator = true;
					sb.AppendFormat("{0}={1}", item.Key, item.Value);
				}
				return sb.ToString();
			}
			else
				throw new ArgumentException("Expected type: Dictionary<string, string>");
		}
	}
}
