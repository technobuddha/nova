using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.ModuleComponents
{
	[TestClass]
	public class ScriptSnippetTests
	{

//--- support functions --------------------------------------
		public ScriptSnippetTests()
		{
		}

		private ScriptSnippet CreateDefaultScriptSnippet()
		{
			Guid id = Guid.NewGuid();
			ScriptSnippet scriptSnippet = new ScriptSnippet() { ID = id };
			scriptSnippet.FunctionName = _defaultFunctionName;
			scriptSnippet.Description = _defaultDescription;
			scriptSnippet.ScriptContent = _defaultScriptContent;
			return scriptSnippet;
		}
		string _defaultFunctionName = "FunctionName";
		string _defaultDescription = "Description";
		string _defaultScriptContent = "Code();";
		string _textDifference = "DIFFERENCE";

//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString());

			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(EntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ScriptSnippet.FunctionName), _defaultFunctionName,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ScriptSnippet.Description), _defaultDescription,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ScriptSnippet.ScriptContent), _defaultScriptContent,
				typeof(EnumeratedStringDifferenceDetector));

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_FunctionName()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();
			revision.FunctionName = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(ScriptSnippet.FunctionName), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultFunctionName, _textDifference, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Description()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();
			revision.Description = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ScriptSnippet.Description), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), _defaultDescription, revision.Description, 
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ScriptContent()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();
			revision.ScriptContent = "//" + original.ScriptContent;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource,
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ScriptSnippet.ScriptContent), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), _defaultScriptContent, revision.ScriptContent, 
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_IncludeNoChange()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				true, 3);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ScriptSnippet.FunctionName), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultFunctionName, _defaultFunctionName,
				DifferenceType.Unchanged);
			var propDifferenceResult2 = runner.FindPropertyDifferenceResult(
				differences, nameof(ScriptSnippet.Description), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult2, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultDescription, _defaultDescription, DifferenceType.Unchanged);
			var propDifferenceResult3 = runner.FindPropertyDifferenceResult(
				differences, nameof(ScriptSnippet.ScriptContent), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult3, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultScriptContent, _defaultScriptContent, DifferenceType.Unchanged);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ConfirmPropertySources()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());

			IEntitySimilarityDetector detector = 
				runner.TestEntitySimilarityDetector(originalEntitySource, 
				typeof(EntitySimilarityDetector), 3);
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(ScriptSnippet.FunctionName), _defaultFunctionName,
				typeof(EnumeratedStringSimilarityDetector));

			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(ScriptSnippet.Description), _defaultDescription,
				typeof(EnumeratedStringSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(ScriptSnippet.ScriptContent), _defaultScriptContent,
				typeof(EnumeratedStringSimilarityDetector));
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_Identical()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.FunctionName), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.Description), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.ScriptContent), EntitySimilarityAlgorithm.ExactMatch);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_FunctionName()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();
			revision.FunctionName = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.FunctionName), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.Description), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.ScriptContent), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_Description()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();
			revision.Description = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.FunctionName), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.Description), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.ScriptContent), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ScriptContent()
		{
			ScriptSnippet original = CreateDefaultScriptSnippet();
			ScriptSnippet revision = CreateDefaultScriptSnippet();
			revision.ScriptContent = "//" + original.ScriptContent;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.FunctionName), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.Description), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ScriptSnippet.ScriptContent), EntitySimilarityAlgorithm.NoMatch);
		}


	}
}
