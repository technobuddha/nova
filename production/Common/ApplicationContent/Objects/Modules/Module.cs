using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;
using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class Module: IEquatable<Module>
	{
		#region Constructors
		public Module()
			: this(DefaultName, null)
		{
		}
		public Module(int? moduleId = null)
			:this(DefaultName, moduleId)
		{
		}

		public Module(int? moduleId, int? applicationID)
			:this(DefaultName, moduleId, applicationID)
		{
		}

		public Module(string moduleName, int? moduleId, int? applicationID = null)
		{
			this.Name				= moduleName;
			this.ApplicationId		= applicationID;
			if (moduleId.HasValue)
				this.ModuleId = moduleId.Value;

			this.ModuleTags			= new Dictionary<string, string>();
		}
#endregion

#region Static Fields
		public	static readonly string					DefaultName				= "[Module]";

		public	static readonly string					ModuleType				= "module";
#endregion

#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	string																Name					{ get; set; }

		[Key]
		[JsonProperty]
		public	int																	ModuleId				{ get; set; }

		[JsonProperty]
		public	int?																ApplicationId			{ get; set; }


		[DifferenceDetector(typeof(TagsDifferenceDetector))]
		[SimilarityDetector(typeof(TagsSimilarityDetector))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, string>											ModuleTags				{ get; set; }

		[JsonProperty]
		public	bool																IsTemplate				{ get; set; }

		[JsonProperty]
		public	int?																BasedOnTemplate			{ get; set; }

		[JsonProperty]
		public	int?																BasedOnCopy				{ get; set; }

		[JsonProperty]
		public	bool																IsRandom				{ get; set; }

		[JsonIgnore]
		public	abstract string														Type					{ get; }

		/// <summary>
		/// When the entity was created. In UTC.
		/// </summary>
		[JsonProperty]
		[JsonConverter(typeof(IsoDateTimeWithNullConverter))]
		public DateTime																Created					{ get; set; }

		/// <summary>
		/// The user that created this entity.
		/// </summary>
		[JsonProperty]
		public string																CreatedUser				{ get; set; }

		/// <summary>
		/// When the entity was last modified. In UTC.
		/// </summary>
		[JsonProperty]
		[JsonConverter(typeof(IsoDateTimeWithNullConverter))]
		public DateTime																LastModified			{ get; set; }

		/// <summary>
		/// The user that last modified this entity.
		/// </summary>
		[JsonProperty]
		public string																LastModifiedUser		{ get; set; }

		/// <summary>
		/// Modules are not deleted when the user removes them. 
		/// Instead this is set to true and they are no longer exposed.
		/// </summary>
		/// <remarks>
		/// <para>Allows versioning to have a placeholder of a "deleted" module
		/// with the original primary key.</para>
		/// </remarks>
		[JsonIgnore]
		public bool Deleted { get; set; }

		[JsonIgnore]
		public	abstract Dictionary<LanguageCode, List<ModuleComponent>>			AllComponents			{ get; }
#endregion

#region Methods

		public void Visit(Action<string, ModuleComponent> component)
		{
			foreach(KeyValuePair<string, List<ModuleComponent>> kvp in this.AllComponents)
			{
				foreach(ModuleComponent mc in kvp.Value)
					Visit(kvp.Key, mc, component);
			}
		}

		private void Visit(string language, ModuleComponent c, Action<string, ModuleComponent> componentCallback)
		{
			componentCallback?.Invoke(language, c);

			if(c is ConditionBlock)
			{
				foreach(ModuleComponent mc in (c as ConditionBlock).ConditionContents)
					Visit(language, mc, componentCallback);
			}
			else
			if(c is LoopBlock)
			{
				foreach(ModuleComponent mc in (c as LoopBlock).LoopContents)
					Visit(language, mc, componentCallback);
			}
			else
			if(c is ModuleCase)
			{
				ModuleCase	mCase	= c as ModuleCase;
				mCase.InitConditions();
				foreach(ConditionBlock cb in mCase.When)
					Visit(language, cb, componentCallback);

				if(mCase.Otherwise != null)
				{
					foreach(ModuleComponent mc in mCase.Otherwise)
						Visit(language, mc, componentCallback);
				}
			}
		}

		/// <summary>
		/// Builds a list of all Definition Names found in this module.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public virtual void ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			foreach(KeyValuePair<string, List<ModuleComponent>> kvp in this.AllComponents)
			{
				foreach (ModuleComponent mc in kvp.Value)
					mc.ScanDefinitions(foundNames);
			}
		}

		public virtual void RemoveLanguage(string language) { }
#endregion

#region IEquatable
		public bool Equals(Module other)
		{
			return other != null && this.GetType() == other.GetType() &&
				(this.Name		== null			? other.Name				== null :this.Name.Equals(other.Name)								) &&
				(this.ModuleTags		== null ? other.ModuleTags			== null :this.ModuleTags.EqualsDictionary(other.ModuleTags)			);
		}
#endregion
	}
}
