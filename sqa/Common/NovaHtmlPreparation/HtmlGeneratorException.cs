using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Any IHtmlGenerator can report a severe error with this class.
	/// </summary>
	public class HtmlGeneratorException : Exception
	{
		public HtmlGeneratorException(string message) : base(message)
		{

		}
		public HtmlGeneratorException(string message, Exception innerException) : base(message, innerException)
		{

		}
	}
}
