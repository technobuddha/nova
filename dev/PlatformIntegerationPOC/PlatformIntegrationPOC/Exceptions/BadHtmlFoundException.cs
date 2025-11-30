using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace PlatformIntegration.Exceptions
{
	public class BadHtmlFoundException : Exception
	{
		public BadHtmlFoundException(string pluginName, string htmlFound, string message) : base(message)
		{
			this.PluginName = pluginName;
			this.HtmlFound = htmlFound;
		}

		public BadHtmlFoundException(string pluginName, string htmlFound, string message, Exception innerException) : base(message, innerException)
		{
			this.PluginName = pluginName;
			this.HtmlFound = htmlFound;
		}

		/// <summary>
		/// The name of the plugin that generated the html.
		/// </summary>
		public string PluginName { get; private set; }

		/// <summary>
		/// The html representing that pluging with the error.
		/// </summary>
		public string HtmlFound { get; private set; }
	}
}
