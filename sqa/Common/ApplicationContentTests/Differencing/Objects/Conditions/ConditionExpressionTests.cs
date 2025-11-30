using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.Conditions
{
	[TestClass]
	public class ConditionExpressionTests
	{
//--- support functions --------------------------------------
		public ConditionExpressionTests()
		{

		}

		private ConditionExpression CreateDefaultConditionExpression(
			string conditionVariable = _defaultConditionVariable,
			ConditionOperator conditionOperator = _defaultConditionOperator,
			List<string> revValues = null)
		{
			ConditionExpression conditionExpression = new ConditionExpression(
				conditionVariable, conditionOperator, revValues);
			return conditionExpression;
		}
		const string _defaultConditionVariable = "VARIABLE";
		const ConditionOperator _defaultConditionOperator = ConditionOperator.EMPTY;
		const string _textualDifference = "DIFFERENT";
		const string _valueInDefaultValues = "abc";
		List<string> _defaultValues = new List<string>() { _valueInDefaultValues };
		List<string> _altValues = new List<string>() { _textualDifference };



//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmSourceProperties()
		{
			ConditionExpression original = CreateDefaultConditionExpression();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(ConditionExpressionEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(ConditionExpression.ConditionVariable), _defaultConditionVariable,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(ConditionExpression.ConditionOperator), _defaultConditionOperator,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(ConditionExpression.ConditionValues), null,
				typeof(EnumerableOfTDifferenceDetector<string>));
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			ConditionExpression original = CreateDefaultConditionExpression();
			ConditionExpression revision = CreateDefaultConditionExpression();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionVariable()
		{
			ConditionExpression original = CreateDefaultConditionExpression();
			ConditionExpression revision = CreateDefaultConditionExpression(_textualDifference);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionVariable), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult),
				_defaultConditionVariable, _textualDifference, DifferenceType.Changed);


		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionOperator()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, _defaultConditionOperator);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.LESSTHAN);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionOperator), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(_defaultConditionOperator), 
				Convert.ToInt32(ConditionOperator.LESSTHAN), DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionOperator_OmitsConditionValuesProperty()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, _defaultConditionOperator, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, _defaultConditionOperator, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			var differences = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, false, 0);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionOperator_OmitsConditionValuesProperty2()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.EMPTY, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.NOTEMPTY, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionOperator), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionOperator.EMPTY), 
				Convert.ToInt32(ConditionOperator.NOTEMPTY), 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionOperator_OrigOmitsConditionValuesProperty()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.EMPTY, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.ISNOT, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 2);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionOperator), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionOperator.EMPTY), 
				Convert.ToInt32(ConditionOperator.ISNOT), DifferenceType.Changed);
			var propDifferenceResult2 = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionValues), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult2, 0,
				typeof(ListOfTDifferenceResult<string>), 
				null, 
				_altValues, DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionOperator_RevOmitsConditionValuesProperty()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.ISNOT, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.EMPTY, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 2);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionOperator), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionOperator.ISNOT), 
				Convert.ToInt32(ConditionOperator.EMPTY), DifferenceType.Changed);
			var propDifferenceResult2 = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionValues), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult2, 0,
				typeof(ListOfTDifferenceResult<string>), 
				_defaultValues, 
				null, DifferenceType.Removed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ConditionValues()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			var differences = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionValues), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(ListOfTDifferenceResult<string>), 
				_defaultValues, _altValues, 
				DifferenceType.Changed);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_IncludeNoChange()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _defaultValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				true, 3);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionVariable), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultConditionVariable, 
				_defaultConditionVariable,
				DifferenceType.Unchanged);
			var propDifferenceResult2 = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionOperator), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult2, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(ConditionOperator.IS), 
				Convert.ToInt32(ConditionOperator.IS), 
				DifferenceType.Unchanged);
			var propDifferenceResult3 = runner.FindPropertyDifferenceResult(
				differences, nameof(ConditionExpression.ConditionValues), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult3, 0,
				typeof(ListOfTDifferenceResult<string>), _defaultValues, _defaultValues, 
				DifferenceType.Unchanged);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ConfirmSourceProperties()
		{
			ConditionExpression original = CreateDefaultConditionExpression();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);

			IEntitySimilarityDetector detector = 
				runner.TestEntitySimilarityDetector(originalEntitySource, 
				typeof(ConditionExpressionEntitySimilarityDetector), 3);
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(ConditionExpression.ConditionVariable), _defaultConditionVariable,
				typeof(EnumeratedStringSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(ConditionExpression.ConditionOperator), 
				_defaultConditionOperator,
				typeof(EnumeratedTypeSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(ConditionExpression.ConditionValues), null,
				typeof(EnumerableOfTSimilarityDetector<string>));

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ExactMatch()
		{
			ConditionExpression original = CreateDefaultConditionExpression();
			ConditionExpression revision = CreateDefaultConditionExpression();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionVariable),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionOperator),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionValues),
				EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ConditionVariable()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_textualDifference, ConditionOperator.IS, _defaultValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionVariable),
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionOperator),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionValues),
				EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ConditionOperator()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.ISNOT, _defaultValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionVariable),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionOperator),
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionValues),
				EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ConditionValues()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.IS, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionVariable),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionOperator),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionValues),
				EntitySimilarityAlgorithm.NoMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ExactMatch_ConditionOperator_BothOmitConditionValues_ConditionValuesDifferent()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.EMPTY, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.EMPTY, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionVariable),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionOperator),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionValues),
				EntitySimilarityAlgorithm.NoMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ConditionOperator_OrigOmitsConditionValues()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.EMPTY, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.ISNOT, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionVariable),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionOperator),
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionValues),
				EntitySimilarityAlgorithm.NoMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ConditionOperator_RevOmitsConditionValues()
		{
			ConditionExpression original = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.ISNOT, _defaultValues);
			ConditionExpression revision = CreateDefaultConditionExpression(
				_defaultConditionVariable, ConditionOperator.EMPTY, _altValues);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original);
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision);

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionVariable),
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionOperator),
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ConditionExpression.ConditionValues),
				EntitySimilarityAlgorithm.NoMatch);
		}
	}
}
