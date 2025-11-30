using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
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
	public class ModuleActionTests
	{
//--- support functions --------------------------------------
		public ModuleActionTests()
		{
			_defaultActionValue = new PromptList();
			_defaultActionValue.Add(new StaticPrompt() { Text = _expectedDefaultActionValue });

		}

		private ModuleAction CreateDefaultModuleAction(ModuleActionType actionType)
		{
			Guid id = Guid.NewGuid();
			ModuleAction moduleAction = new ModuleAction() { ID = id };
			moduleAction.ActionType = actionType;
			moduleAction.ActionDefinition = _defaultActionDefinition;
			moduleAction.CallResult = _defaultCallResult;
			moduleAction.Language = _defaultLanguageCode;
			moduleAction.ActionValue = _defaultActionValue;
			moduleAction.Time = _defaultTime;
			moduleAction.Target = new ModuleReference<Module>(null);
			moduleAction.Target.Name = _defaultTarget;
			moduleAction.Operator = _defaultOperator;
			return moduleAction;
		}

		CallResult _defaultCallResult = CallResult.INBOUND;
		string _defaultActionDefinition = "abc";
		string _defaultLanguageCode = "en";
		string _defaultTime = "00.10:20";
		string _expectedDefaultActionValue = "def";
		PromptList _defaultActionValue;
		string _textDifference = "DIFFERENCE";
		const string _defaultTarget = "Target";
		string _expectedTarget = "Enable " + _defaultTarget;
		const ActionOperator _defaultOperator = ActionOperator.TO;

//--- test cases ---------------------------------------------	
		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString());

			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(ModuleActionEntityDifferenceDetector), 8);
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.ActionType), ModuleActionType.ExitModule,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.ActionDefinition), _defaultActionDefinition,
				typeof(DefinitionNameDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.CallResult), _defaultCallResult,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.Language), _defaultLanguageCode,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.ActionValue), _expectedDefaultActionValue,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.Time), _defaultTime,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.Target), _expectedTarget,
				typeof(CaseInsensitiveEnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(ModuleAction.Operator), _defaultOperator,
				typeof(EnumeratedTypeDifferenceDetector));


		}

	
		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_ModuleActionTypeExitModule()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.ExitModule);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_ModuleActionTypeDelay()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.Delay);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.Delay);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleActionTypeExitModuleToDelay()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.Delay);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 2);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionType), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ModuleActionType.ExitModule), 
				Convert.ToInt32(ModuleActionType.Delay), 
				DifferenceType.Changed);
			var propDiffResult2 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.Time), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult2, 0,
				typeof(EnumeratedStringDifferenceResult),
				"", _defaultTime,
				DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleActionTypeExitModuleToEndCall()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.EndCall);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 1);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionType), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ModuleActionType.ExitModule), 
				Convert.ToInt32(ModuleActionType.EndCall), 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleActionTypeExitModuleToGetUsersByMrn()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.GetUsersByMrn);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 2);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionType), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ModuleActionType.ExitModule), 
				Convert.ToInt32(ModuleActionType.GetUsersByMrn), 
				DifferenceType.Changed);
			var propDiffResult2 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionDefinition), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult2, 0,
				typeof(TypeCustomizableDifferenceResult<string>),
				"", _defaultActionDefinition,
				DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleActionTypeExitModuleToGetUsersByPhone()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.GetUsersByPhone);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 2);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionType), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ModuleActionType.ExitModule), 
				Convert.ToInt32(ModuleActionType.GetUsersByPhone), 
				DifferenceType.Changed);
			var propDiffResult2 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionDefinition), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult2, 0,
				typeof(TypeCustomizableDifferenceResult<string>),
				"", _defaultActionDefinition,
				DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleActionTypeExitModuleToCallResult()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetCallResult);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 2);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionType), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ModuleActionType.ExitModule), 
				Convert.ToInt32(ModuleActionType.SetCallResult), 
				DifferenceType.Changed);
			var propDiffResult2 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.CallResult), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult2, 0,
				typeof(EnumeratedTypeDifferenceResult),
				0, Convert.ToInt32(_defaultCallResult),
				DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleActionTypeExitModuleToSetLanguage()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetLanguage);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 2);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionType), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ModuleActionType.ExitModule), 
				Convert.ToInt32(ModuleActionType.SetLanguage), 
				DifferenceType.Changed);
			var propDiffResult2 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.Language), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult2, 0,
				typeof(EnumeratedStringDifferenceResult),
				"", _defaultLanguageCode,
				DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ModuleActionTypeExitModuleToSetDefinition()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetDefinition);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, false, 4);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionType), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ModuleActionType.ExitModule), 
				Convert.ToInt32(ModuleActionType.SetDefinition), 
				DifferenceType.Changed);
			var propDiffResult2 = 
				runner.FindPropertyDifferenceResult(diffResults,
				nameof(ModuleAction.ActionDefinition), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult2, 0,
				typeof(TypeCustomizableDifferenceResult<string>),
				"", _defaultActionDefinition,
				DifferenceType.Added);
			var propDiffResult3 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionValue), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult3, 0,
				typeof(FreeFormStringDifferenceResult),
				"", _expectedDefaultActionValue,
				DifferenceType.Added);
			var propDiffResult4 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.Operator), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult4, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(ActionOperator.UNKNOWN), Convert.ToInt32(_defaultOperator),
				DifferenceType.Added);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ActionDefinition()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.GetUsersByMrn);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.GetUsersByMrn);
			revision.ActionDefinition = _textDifference;
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionDefinition), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(TypeCustomizableDifferenceResult<string>),
				_defaultActionDefinition, _textDifference,
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_CallResult()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.SetCallResult);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetCallResult);
			revision.CallResult = CallResult.MSG_MACHINE;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.CallResult), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(_defaultCallResult), 
				Convert.ToInt32(CallResult.MSG_MACHINE),
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Language()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.SetLanguage);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetLanguage);
			revision.Language = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource,
				false, 1);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.Language), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult),
				_defaultLanguageCode, _textDifference,
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ActionValue()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.SetDefinition);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetDefinition);
			revision.ActionValue = new PromptList();
			revision.ActionValue.Add(new StaticPrompt(_textDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);

			var propDiffResult2 = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.ActionValue), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult2, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultActionValue, _textDifference,
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_Time()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.Delay);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.Delay);
			revision.Time = "00.12:25";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var diffResults = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDiffResult = 
				runner.FindPropertyDifferenceResult(diffResults, nameof(ModuleAction.Time), 1);
			runner.CheckPropertyDifferenceResultChild(propDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult),
				_defaultTime, "00.12:25",
				DifferenceType.Changed);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.ExitModule);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionDefinition), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.CallResult), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Language), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionValue), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Time), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentActionType()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.ExitModule);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.Delay);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionType), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionDefinition), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.CallResult), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Language), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionValue), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Time), EntitySimilarityAlgorithm.ExactMatch);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentCallResult()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.SetCallResult);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetCallResult);
			revision.CallResult = CallResult.DONT_CALL;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionDefinition), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.CallResult), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Language), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionValue), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Time), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentActionDefinition()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.SetDefinition);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetDefinition);
			revision.ActionDefinition = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionDefinition), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.CallResult), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Language), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionValue), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Time), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentLanguage()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.SetLanguage);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetLanguage);
			revision.Language = _textDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionDefinition), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.CallResult), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Language), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionValue), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Time), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentActionValue()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.SetDefinition);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.SetDefinition);
			revision.ActionValue = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionDefinition), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.CallResult), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Language), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionValue), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Time), EntitySimilarityAlgorithm.ExactMatch);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DifferentTime()
		{
			ModuleAction original = CreateDefaultModuleAction(ModuleActionType.Delay);
			ModuleAction revision = CreateDefaultModuleAction(ModuleActionType.Delay);
			revision.Time = "00.12:25";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionDefinition), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.CallResult), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Language), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.ActionValue), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(ModuleAction.Time), EntitySimilarityAlgorithm.NoMatch);

		}

	}
}
