using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using System.Collections.Generic;
using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class EmailModule : Module
	{
		#region Constructors
		public EmailModule()
		: this(DefaultName, null)
		{
		}
		public EmailModule(int? moduleId)
		:this(DefaultName, moduleId)
		{
		}

		public EmailModule(string moduleName, int? moduleId)
		:base(moduleName, moduleId)
		{
			this.HtmlContent = new Dictionary<LanguageCode, string>();
		}
		#endregion

		#region Static Fields
		public	new static readonly string			DefaultName						= "[Email Module]";

		public	new static readonly string			ModuleType						= "emailModule";
		#endregion

		#region Properties
		[DifferenceDetector(typeof(HtmlContentDifferenceDetector))]
		[SimilarityDetector(typeof(HtmlContentSimilarityDetector))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<LanguageCode, string>								HtmlContent						{ get; set; }

		/// <summary>
		/// Values in a Dictionary where each represents data for a single language
		/// defined in an EmailApplication.
		/// </summary>
		/// <remarks>
		/// <para>The Dictionary's key is the language ID.</para>
		/// <para>There is no requirement to have a key or any values in this object found in the Dictionary.
		/// The FromField and SubjectLine are overrides if they are supplied.</para>
		/// </remarks>
		//!!PENDING: DifferenceDetector for LanguageData
		[JsonProperty(TypeNameHandling = TypeNameHandling.None)]
		public Dictionary<string, EmailModuleLanguage>								LanguageData				{ get; set; }


		[JsonIgnore]
		public	override string													Type							{ get { return ModuleType; } }

		[JsonIgnore]
		public	override Dictionary<LanguageCode, List<ModuleComponent>>		AllComponents					{ get { return new Dictionary<LanguageCode, List<ModuleComponent>>(); } }
		#endregion

		/// <summary>
		/// Builds a list of all Definition Names found in this module.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
	  public override void ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			base.ScanDefinitions(foundNames);
			if (this.LanguageData != null)
				foreach(KeyValuePair<string, EmailModuleLanguage> item in this.LanguageData)
				{
					item.Value.ScanDefinitions(foundNames);
				}
			//!!NOTE: Searching the HtmlContent is not supported in ApplicationContent
			// because we want to keep AngleSharp out of it.
			// Relevant code is in the NovaHtmlPreparation library.
		}

		#region IEquatable
		public bool Equals(EmailModule other)
		{
			return	(other != null && base.Equals(other)																		) &&
					(this.HtmlContent	== null	? other.HtmlContent		==  null : this.HtmlContent.Equals(other.HtmlContent)	
					);
		}
		#endregion
	}
}
