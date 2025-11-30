using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using AngleSharp.Dom.Html;
using AngleSharp.Parser.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.NovaHtmlPreparation.HtmlExplorers;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Contains available HtmlExplorers.
	/// </summary>
	public class HtmlExplorersFactory
	{
		/// <summary>
		/// Singleton with all available Explorers preregistered
		/// </summary>
		public static HtmlExplorersFactory Default
		{
			get
			{
				if (_default == null)
				{
					_default = new HtmlExplorersFactory();
					_default.RegisterAllStandardExplorers();
				}
				return _default;
			}
		}
		private static HtmlExplorersFactory _default = null;

		public List<IHtmlExplorer> Explorers { get; } = new List<IHtmlExplorer>();

		public void RegisterAllStandardExplorers()
		{
			this.Register(new ElizaDefinitionHtmlExplorer());
			this.Register(new ElizaConditionHtmlExplorer());
			this.Register(new ElizaLinkHtmlExplorer());
		}

		public void Register(IHtmlExplorer explorer)
		{
			this.Explorers.Add(explorer);
		}

		/// <summary>
		/// Adds unique definition names found within the various HtmlContent properties of this module.
		/// </summary>
		/// <param name="module"></param>
		/// <param name="foundNames"></param>
		public void ScanDefinitions(EmailModule module, UniqueDefinitionNames foundNames)
		{
			foreach (var item in module.HtmlContent)
			{
				HtmlParser htmlParser = new HtmlParser();
				IHtmlDocument htmlDocument = htmlParser.Parse(item.Value);
				foreach (IHtmlExplorer explorer in Explorers)
					explorer.ScanDefinitions(htmlDocument.DocumentElement, htmlDocument, foundNames);
			}
		}
	}
}
