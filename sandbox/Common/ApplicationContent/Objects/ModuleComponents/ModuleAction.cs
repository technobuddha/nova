using System;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using DefinitionName = System.String;
using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector(typeof(ModuleActionEntityDifferenceDetector))]
	[SimilarityDetector(typeof(ModuleActionEntitySimilarityDetector))]
	[JsonObject(MemberSerialization.OptIn)]
	public class ModuleAction: ModuleComponent
	{
		#region Constructors
		public ModuleAction()
			:this(ModuleActionType.ExitModule)
		{
		}

		public ModuleAction(ModuleActionType actionName)
			:base()
		{
			ActionType			= actionName;
			Operator			= ActionOperator.TO;
		}
		#endregion
		#region Fields
		private	TimeSpan	_time;
		#endregion
		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	ModuleActionType						ActionType								{ get; set; }

		[DifferenceDetector(typeof(DefinitionNameDifferenceDetector))]
		[SimilarityDetector(typeof(DefinitionNameSimilarityDetector))]
		[JsonProperty]
		public	DefinitionName							ActionDefinition						{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	CallResult								CallResult								{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	LanguageCode							Language								{ get; set; }

		/* ALERT: While this is a PromptList type, it should not be used for binding. Only for storage. */
		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector), ValueReaderType = typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector), ValueReaderType = typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList								ActionValue								{ get; set; }


		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	ActionOperator							Operator								{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public string									Time
		{
			get { return _time.ToString("dd\\.hh\\:mm"); }
			set { _time = TimeSpan.Zero; if(value != null) TimeSpan.TryParse(value + ":00", out _time); }
		}

		[DifferenceDetector(typeof(CaseInsensitiveEnumeratedStringDifferenceDetector),
			ValueReaderType = typeof(ModuleActionTargetValueReader))]
		[SimilarityDetector(typeof(CaseInsensitiveEnumeratedStringSimilarityDetector),
			ValueReaderType = typeof(ModuleActionTargetValueReader))]
		[JsonProperty]
		public		ModuleReference<Module>	Target							{ get; set; }

		#endregion
		#region Methods
		public override	void		Mark(Application application)
		{
			if(this.ActionType == ModuleActionType.SetDefinition)
			{
				string	key	= this.ActionDefinition.ToLower();
				if(application.Definitions.ContainsKey(key) && application.Definitions[key] is PromptBuilder)
					this.ActionValue.Mark(application);
			}
		}

		public		override	void		 Unmark(Application application)
		{
			if(this.ActionType == ModuleActionType.SetDefinition)
			{
				string	key	= this.ActionDefinition.ToLower();
				if(application.Definitions.ContainsKey(key) && application.Definitions[key] is PromptBuilder)
					this.ActionValue.Unmark();
			}

		}

		public		override	void		Unbind(Application application)
		{
			if(this.ActionType == ModuleActionType.SetDefinition)
			{
				string	key	= this.ActionDefinition.ToLower();
				if(application.Definitions.ContainsKey(key) && application.Definitions[key] is PromptBuilder)
					this.ActionValue.Unbind();
			}
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
		}

		public override			void		Visit(Action<PromptList> promptList)
		{
			if(this.ActionType == ModuleActionType.SetDefinition)
				promptList?.Invoke(this.ActionValue);
		}

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			foundNames.Add(this.ActionDefinition, this);
			this.ActionValue?.ScanDefinitions(foundNames, this);
		}
		#endregion
		#region IEquatable
		public bool Equals(ModuleAction other)
		{
			return	(other != null && base.Equals(other) 																						) &&
					(this.ActionType.Equals(other.ActionType)																					) &&
					(this.ActionDefinition	== null ? other.ActionDefinition	== null : this.ActionDefinition.Equals(other.ActionDefinition)	) &&
					(this.CallResult.Equals(other.CallResult)																					) &&
					(this.Language			== null ? other.Language			== null : this.Language.Equals(other.Language)					);
		}
		#endregion
	}
}
