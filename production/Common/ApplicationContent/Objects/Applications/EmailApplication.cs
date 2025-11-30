using System.Collections.Generic;
using System.Linq;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public class EmailApplication : FlowApplication
	{
		#region Constructors
		public EmailApplication()
		: this(null)
		{
		}

		public EmailApplication(IModuleResolver moduleResolver = null)
		:this(null, null, moduleResolver)
		{
		}

		public EmailApplication(string applicationName, string applicationDescription, IModuleResolver moduleResolver)
		:base(applicationName, applicationDescription, moduleResolver)
		{
			this.Modules		= new List<ModuleReference<EmailModule>>();
			this.LanguageData	= new Dictionary<string, EmailLanguage>();
		}
		#endregion

		#region Properties
		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonProperty]
		public List<ModuleReference<EmailModule>>					Modules					{ get; set; }

		/// <summary>
		/// ValidLanguagesFor
		/// Returns a list of all language names that are valid for the email application in the context of the resolver.
		/// </summary>
		/// <param name="resolver">A value resolver that provides a context for evaluating the rule associated with the language name.</param>
		/// <returns>A list of all language names whose associated rule evaluates to TRUE in the context of the resolver.</returns>
		public List<string> ValidLanguagesFor(DefinitionResolver resolver)
		{
			List<string> languages = new List<string>();

			try
			{
				// if only one language, consider it to be valid
				if (LanguageData.Count == 1)
				{
					languages.Add(LanguageData.First().Key);
				}
				else
				{
					// if multiple languages, evaluate the rule for each
					// to identify the valid one(s)
					LanguageData.ToList().ForEach(ld =>
					{
						if (ld.Value.Rules.Evaluate(resolver))
							languages.Add(ld.Key);
					});
				}
			}
			catch
			{
				throw;
			}

			return languages;
		}

		/// <summary>
		/// Values in a Dictionary where each represents data for a single language
		/// defined in an EmailApplication.
		/// </summary>
		//!!PENDING: DifferenceDetector for LanguageData
		[JsonProperty(TypeNameHandling = TypeNameHandling.None)]
		public Dictionary<string, EmailLanguage>					LanguageData				{ get; set; }

		[JsonIgnore]
		public override string										ModuleType					{ get { return "emailModule"; } }

		[JsonIgnore]
		public override string										ApplicationType				{ get { return "emailApplication"; } }

		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonIgnore]
		public	override IList<IModuleReference>					AllModules
		{
			get
			{
				IList<IModuleReference>	list	= new List<IModuleReference>();

				list.Add(this.Flow);
				foreach(IModuleReference module in this.Modules) list.Add(module);
				return list;
			}
		}
		#endregion

		#region Methods

		public override bool ModuleDeleted(int moduleId)
		{
			// cannot delete Flow, Inbound or Outbound
			for (int i = 0; i < this.Modules.Count; i++)
			{
				if (this.Modules[i].Reference == moduleId)
				{
					this.Modules.RemoveAt(i);
					return true;
				}
			}
			return false;
		}

#endregion

		/// <summary>
		/// Builds a list of all Definition Names found in this module.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			foreach (var item in this.LanguageData)
				item.Value.ScanDefinitions(foundNames);
		}

		#region IEquatable
		public bool Equals(EmailApplication other)
		{
			return (base.Equals(other));
		}
		#endregion
	}
}
