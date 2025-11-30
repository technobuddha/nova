using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.ModuleComponents
{
	[TestClass]
	public class StatementTests
	{

//--- support functions --------------------------------------
		public StatementTests()
		{
			_defaultPrompts = new PromptList();
			_defaultPrompts.Add(new StaticPrompt(_expectedDefaultPrompts));
			_defaultTags = new Dictionary<string, string>()
				{ { "abc", "def" }, {  "abc1", "def1" }  };
			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			_expectedDefaultTags = (string)tdd.PrepareValue(_defaultTags);
		}

		private Statement CreateDefaultStatement()
		{
			Guid id = Guid.NewGuid();
			Statement note = new Statement() { ID = id };
			note.Prompts = _defaultPrompts;
			note.Tags = _defaultTags;
			return note;
		}
		string _expectedDefaultPrompts = "Prompts";
		PromptList _defaultPrompts;
		Dictionary<string, string> _defaultTags;
		string _textDifference = "DIFFERENCE";
		string _expectedDefaultTags;

//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			Statement original = CreateDefaultStatement();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString());

			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(EntityDifferenceDetector), 2);
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Statement.Prompts), _expectedDefaultPrompts,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Statement.Tags), _defaultTags,
				typeof(TagsDifferenceDetector));

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			Statement original = CreateDefaultStatement();
			Statement revision = CreateDefaultStatement();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Prompts()
		{
			Statement original = CreateDefaultStatement();
			Statement revision = CreateDefaultStatement();
			revision.Prompts = new PromptList();
			revision.Prompts.Add(new StaticPrompt(_textDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(Statement.Prompts), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultPrompts, _textDifference, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Tags()
		{
			Statement original = CreateDefaultStatement();
			Statement revision = CreateDefaultStatement();

			revision.Tags = new Dictionary<string, string>() { { _textDifference, "" } };
			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			var expectedRevTags = tdd.PrepareValue(revision.Tags);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(Statement.Tags), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), _expectedDefaultTags, expectedRevTags, 
				DifferenceType.Changed);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_IncludeNoChange()
		{
			Statement original = CreateDefaultStatement();
			Statement revision = CreateDefaultStatement();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				true, 2);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(Statement.Prompts), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultPrompts, _expectedDefaultPrompts,
				DifferenceType.Unchanged);
			var propDifferenceResult2 = runner.FindPropertyDifferenceResult(
				differences, nameof(Statement.Tags), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult2, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultTags, _expectedDefaultTags, DifferenceType.Unchanged);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ConfirmPropertySources()
		{
			Statement original = CreateDefaultStatement();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());

			IEntitySimilarityDetector detector = 
				runner.TestEntitySimilarityDetector(originalEntitySource, 
				typeof(EntitySimilarityDetector), 2);
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(Statement.Prompts), _expectedDefaultPrompts,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(Statement.Tags), _defaultTags,
				typeof(TagsSimilarityDetector));
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_Identical()
		{
			Statement original = CreateDefaultStatement();
			Statement revision = CreateDefaultStatement();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Statement.Prompts), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Statement.Tags), EntitySimilarityAlgorithm.ExactMatch);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_Prompts()
		{
			Statement original = CreateDefaultStatement();
			Statement revision = CreateDefaultStatement();
			revision.Prompts = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Statement.Prompts), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Statement.Tags), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_Tags()
		{
			Statement original = CreateDefaultStatement();
			Statement revision = CreateDefaultStatement();
			revision.Tags = new Dictionary<string, string>();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Statement.Prompts), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Statement.Tags), EntitySimilarityAlgorithm.NoMatch);
		}

	}
}
