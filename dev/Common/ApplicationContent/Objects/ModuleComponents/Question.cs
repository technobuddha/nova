using System;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector(typeof(QuestionEntityDifferenceDetector))]
	[SimilarityDetector(typeof(QuestionEntitySimilarityDetector))]
	[JsonObject(MemberSerialization.OptIn)]
	public class Question : ModuleComponent
	{
		#region Constructors
		public Question()
			:this(string.Empty, new PromptList(), new List<string>(), new List<PromptList>())
		{
		}

		public Question(string questionLabel, PromptList questionPrompt)
			:this(questionLabel, questionPrompt, new List<string>(), new List<PromptList>(), QuestionType.OpenEnded)
		{
		}

		public Question(string questionLabel, PromptList questionPrompt, List<String> semantics, List<PromptList> pardonMes, QuestionType questionType= QuestionType.Normal)
			:base()
		{
			this.QuestionLabel			= questionLabel;
			this.QuestionPrompt			= questionPrompt;
			this.QuestionType			= questionType;
			this.Semantics				= semantics;
			this.PardonMes				= pardonMes;
			this.HoldPrompt				= new PromptList();
			this.ReadyPrompt			= new PromptList();
			this.LoopTimeout			= 30;
			this.MaxTimeout				= 90;

			this.QuestionTags			= new Dictionary<string, string>();
		}
		#endregion
		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		QuestionType							QuestionType											{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		string									QuestionLabel											{ get; set; }

		[DifferenceDetector(typeof(TagsDifferenceDetector))]
		[SimilarityDetector(typeof(TagsSimilarityDetector))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public		Dictionary<string, string>				QuestionTags											{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector))]
		[JsonProperty]
		public		string									DisplayText												{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType = typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType = typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public		PromptList								QuestionPrompt											{ get; set; }

		[DifferenceDetector(typeof(EnumerableOfTDifferenceDetector<string>))]
		[SimilarityDetector(typeof(EnumerableOfTSimilarityDetector<string>))]
		[JsonProperty]
		public		List<String>							Semantics												{ get; set; }

		[Obsolete("Use PardonMes", true)]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public		PromptList								PardonMe												{ set { this.PardonMes	= new List<PromptList> { value }; } }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector), ValueReaderType = typeof(CombineListOfPromptListReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector), ValueReaderType = typeof(CombineListOfPromptListReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None, ItemTypeNameHandling=TypeNameHandling.None)]
		public		List<PromptList>						PardonMes												{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType = typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType = typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public		PromptList								HoldPrompt												{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType = typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType = typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public		PromptList								ReadyPrompt												{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		int										LoopTimeout												{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		int										MaxTimeout												{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		bool									EnableAMD												{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		bool									EnableDTMF												{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		VerificationType						VerificationType										{ get; set; }


		[DifferenceDetector(typeof(DefinitionNameDifferenceDetector))]
		[SimilarityDetector(typeof(DefinitionNameSimilarityDetector))]
		[JsonProperty]
		public		string									Verification											{ get; set; }


		[JsonIgnore]
		public	bool										GrammarMatched											{ get; set; }
		#endregion
		#region Methods
		public override void Mark(Application application)
		{
			this.QuestionPrompt.Mark(application);

			if(this.HoldPrompt != null)		this.HoldPrompt.Mark(application);
			if(this.ReadyPrompt != null)	this.ReadyPrompt.Mark(application);
			if(this.PardonMes != null)		this.PardonMes.ForEach(pm => pm.Mark(application));
		}

		public override void Unmark(Application application)
		{
			this.QuestionPrompt.Unmark();

			if(this.HoldPrompt != null)		this.HoldPrompt.Unmark();
			if(this.ReadyPrompt != null)	this.ReadyPrompt.Unmark();
			if(this.PardonMes != null)		this.PardonMes.ForEach(pm => pm.Unmark());
		}

		public override void Unbind(Application application)
		{
			this.QuestionPrompt.Unbind();

			if(this.HoldPrompt != null)		this.HoldPrompt.Unbind();
			if(this.ReadyPrompt != null)	this.ReadyPrompt.Unbind();
			if(this.PardonMes != null)		this.PardonMes.ForEach(pm => pm.Unbind());
		}
		public override			void		Visit(Action<ModuleComponent> component)
		{
		}

		public override			void		Visit(Action<PromptList> promptList)
		{
			switch(this.QuestionType)
			{
				case QuestionType.Normal:
				{
					promptList?.Invoke(this.QuestionPrompt);
					this.PardonMes?.ForEach(pm => promptList?.Invoke(pm));
					break;
				}

				case QuestionType.OpenEnded:
				{
					promptList?.Invoke(this.QuestionPrompt);
					break;
				}

				case QuestionType.Hold:
				{
					promptList?.Invoke(this.QuestionPrompt);
					if(this.ReadyPrompt != null && this.ReadyPrompt.Count > 0)
						promptList?.Invoke(this.ReadyPrompt);
					if(this.HoldPrompt != null && this.HoldPrompt.Count > 0)
						promptList?.Invoke(this.HoldPrompt);
					break;
				}
			}
		}

		public		List<string>	OperativeSemantics()
		{
			if(this.Semantics == null)
				return new List<string> { "DEFAULT" };
			else
			if(this.Semantics.Count == 2 && this.Semantics.Contains("PASSED") && this.Semantics.Contains("FAILED"))
				return new List<string>(this.Semantics);
			else
			{
				List<string>	list	= new List<string>(this.Semantics);
				list.Add("DEFAULT");
				return list;
			}
		}
		//#endregion
		//#region defaultSemantic
		public		string			DefaultSemantic()
		{
			if(this.Semantics == null || this.Semantics.Count != 2 || !this.Semantics.Contains("PASSED") || !this.Semantics.Contains("FAILED"))
				return "DEFAULT";
			else
				return "FAILED";
		}
		//#endregion

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			this.QuestionPrompt?.ScanDefinitions(foundNames, this);
			this.PardonMes?.ForEach(pm => pm.ScanDefinitions(foundNames, this));
			this.HoldPrompt?.ScanDefinitions(foundNames, this);
			this.ReadyPrompt?.ScanDefinitions(foundNames, this);
		}
		#endregion
		#region IEquatable
		public bool Equals(Question other)
		{
			return other != null && base.Equals(other) &&
				(this.QuestionLabel			== null ? other.QuestionLabel		== null :this.QuestionLabel.Equals(other.QuestionLabel)						) &&
				(this.QuestionPrompt		== null ? other.QuestionPrompt		== null :this.QuestionPrompt.Equals(other.QuestionPrompt)					) &&
				(this.QuestionTags			== null ? other.QuestionTags		== null	:this.QuestionTags.EqualsDictionary(other.QuestionTags)				) &&
				(this.Semantics				== null ? other.Semantics			== null : this.Semantics.EqualsList(other.Semantics)						) &&
				(this.PardonMes				== null ? other.PardonMes			== null : this.PardonMes.EqualsList(other.PardonMes)						);
		}
		#endregion
	}
}
