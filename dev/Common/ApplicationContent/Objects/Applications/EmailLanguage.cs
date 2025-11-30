using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	/// <summary>
	/// Values in a Dictionary where each represents data for a single language
	/// defined in an EmailApplication.
	/// </summary>
	/// <remarks>
	/// <para>Data conversion is needed to move obsolete EmailApplication.LanguageRules[name]
	/// to one of these.</para>
	/// </remarks>
	public class EmailLanguage
	{
		/// <summary>
		/// Condition that determines if this EmailLanguage is active.
		/// </summary>
		/// <remarks>
		/// <para>Conversion retrieves this data from EmailAddress.LanguageRules.</para>
		/// </remarks>
		[DifferenceDetector(typeof(EntityPropertyValueDifferenceDetector))]
		[SimilarityDetector(typeof(EntityPropertyValueSimilarityDetector))]
		[JsonProperty]
		public Condition Rules { get; set; }

		/// <summary>
		/// Email address for the From field.
		/// </summary>
		/// <remarks>
		/// <para>Conversion retrieves this data from EmailAddress.FromField.</para>
		/// </remarks>
		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public PromptList FromField { get; set; }

		/// <summary>
		/// Display name for the From field. optional
		/// </summary>
		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public PromptList FromDisplayName { get; set; }


		/// <summary>
		/// Email Subject field
		/// </summary>
		/// <remarks>
		/// <para>Conversion retrieves this data from EmailAddress.SubjectLine.</para>
		/// </remarks>
		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public PromptList SubjectLine { get; set; }

		/// <summary>
		/// Email Preheader content
		/// </summary>
		/// <remarks>
		/// A "Preheader" is not a real field on an email. Instead it is content injected into 
		/// the HTML body at the beginning that the email client extracts and shows in an 
		/// abbreviated form. Our Email generator will inject this text just after the body tag,
		/// enclosed by some HTML that hides it from the visual content.
		/// </remarks>
		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public PromptList Preheader { get; set; }

		/// <summary>
		/// Builds a list of all Definition Names found in this module.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public virtual void ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			Rules?.ScanDefinitions(foundNames);
			FromField?.ScanDefinitions(foundNames, this);
			FromDisplayName?.ScanDefinitions(foundNames, this);
			SubjectLine?.ScanDefinitions(foundNames, this);
			Preheader?.ScanDefinitions(foundNames, false);
		}

	}
}
