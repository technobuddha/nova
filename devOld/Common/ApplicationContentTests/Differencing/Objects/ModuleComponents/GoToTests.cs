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
	public class GoToTests
	{
//--- support functions --------------------------------------
		public GoToTests()
		{

		}

		private GoTo CreateDefaultGoTo()
		{
			Guid id = Guid.NewGuid();
			GoTo goTo = new GoTo() { ID = id };
			goTo.Target.Name = _defaultName;
			return goTo;
		}
		string _defaultName = "Name";
		string _textDifference = "DIFFERENT";

//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			GoTo original = CreateDefaultGoTo();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(EntityDifferenceDetector), 1);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(GoTo.Target), _defaultName,
				typeof(CaseInsensitiveEnumeratedStringDifferenceDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			GoTo original = CreateDefaultGoTo();
			GoTo revision = CreateDefaultGoTo();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_DifferentTarget()
		{
			GoTo original = CreateDefaultGoTo();
			GoTo revision = CreateDefaultGoTo();
			revision.Target.Name = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, nameof(GoTo.Target), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultName, _textDifference, 
				DifferenceType.Changed);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_SameTarget_IncludeNoChange()
		{
			GoTo original = CreateDefaultGoTo();
			GoTo revision = CreateDefaultGoTo();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var differences = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				true, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, nameof(GoTo.Target), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultName, _defaultName, DifferenceType.Unchanged);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ConfirmPropertySources()
		{
			GoTo original = CreateDefaultGoTo();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());

			IEntitySimilarityDetector detector =
				runner.TestEntitySimilarityDetector(originalEntitySource,
				typeof(EntitySimilarityDetector), 1);
			runner.TestPropertySimilaritySource(originalEntitySource, nameof(GoTo.Target),
				_defaultName,
				typeof(CaseInsensitiveEnumeratedStringSimilarityDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_Identical()
		{
			GoTo original = CreateDefaultGoTo();
			GoTo revision = CreateDefaultGoTo();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(GoTo.Target), EntitySimilarityAlgorithm.ExactMatch);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_DifferentTarget()
		{
			GoTo original = CreateDefaultGoTo();
			GoTo revision = CreateDefaultGoTo();
			revision.Target.Name = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(GoTo.Target), EntitySimilarityAlgorithm.NoMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_Similar_CaseInsensitiveTargetMatch()
		{
			GoTo original = CreateDefaultGoTo();
			GoTo revision = CreateDefaultGoTo();
			revision.Target.Name = revision.Target.Name.ToUpper();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				CaseInsensitiveEnumeratedStringSimilarityDetector.CaseInsensitiveMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(GoTo.Target), CaseInsensitiveEnumeratedStringSimilarityDetector.CaseInsensitiveMatch);
		}


	}
}
