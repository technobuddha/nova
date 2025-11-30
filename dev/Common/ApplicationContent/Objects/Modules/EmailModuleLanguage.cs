using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	/// <summary>
	/// Values in a Dictionary where each represents data for a single language
	/// defined in an EmailModule.
	/// </summary>
	/// <remarks>
	/// <para>The Dictionary's key is the language ID.</para>
	/// <para>There is no requirement to have a key or any values in this object found in the Dictionary.
	/// The FromField and SubjectLine are overrides if they are supplied.</para>
	/// </remarks>
	public class EmailModuleLanguage
	{


		/// <summary>
		/// Email address for the From field. When supplied, it overrides the field from EmailApplication.LanguageData.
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
		/// Display name for the From field. optional. When supplied, it overrides the field from EmailApplication.LanguageData.
		/// </summary>
		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public PromptList FromDisplayName { get; set; }

		/// <summary>
		/// Email Subject field. When supplied, it overrides the field from EmailApplication.LanguageData.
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
			FromField?.ScanDefinitions(foundNames, this);
			FromDisplayName?.ScanDefinitions(foundNames, this);
			SubjectLine?.ScanDefinitions(foundNames, this);
			Preheader?.ScanDefinitions(foundNames, false);			
		}

	}
}
