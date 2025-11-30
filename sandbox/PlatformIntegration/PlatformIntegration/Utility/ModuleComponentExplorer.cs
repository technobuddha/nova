using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using NovaObjects = Eliza.Nova.Common.ApplicationContent.Objects;
using NovaAlgorithms = Eliza.Nova.Common.ApplicationContent.Algorithms;
//using Eliza.CloudX.InteractionDesigner.PlatformIntegration.ValueResolvers;
using Eliza.ElizaUsers.Core;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility
{
	/// <summary>
	/// ModuleComponentExplorer
	/// A sample class demonstrating how to use the ModuleComponentGraphTraversal gizmo in ApplicationContent.Algorithms.
	/// Feed this thing a Nova application and a module and it will walk all of the ModuleComponents in the module,
	/// posting a simple message to the console as it enters the scope of each component, processes each component,
	/// and leaves the scope of each component.
	/// </summary>
	public class ModuleComponentExplorer
	{
		private NovaAlgorithms.ModuleComponentGraphTraversal moduleComponentTraversal;
		//private NovaObjects.Definitions.ValueResolvers.DefinitionValueResolver definitionResolver;
		private NovaObjects.Definitions.DefinitionResolver definitionResolver;

		/// <summary>
		/// Initializes a new instance of class ModuleComponentExplorer
		/// </summary>
		public ModuleComponentExplorer()
		{
			InitializeModuleComponentTraversal();
		}

		/// <summary>
		/// Gets or sets the traversal rule
		/// </summary>
		public NovaAlgorithms.ModuleComponentTraversalRule TraversalRule { get; set; }

		/// <summary>
		/// Explores a Nova application module by navigating through its ModuleComponent collection.
		/// </summary>
		/// <param name="application">The application that the module comes from.</param>
		/// <param name="module">The module whose components should be traversed.</param>
		/// <param name="user">A user to provide context for resolving values and evaluating conditions.</param>
		public void Explore(NovaObjects.Applications.Application application, NovaObjects.Modules.Module module, User user)
		{
			try
			{
				// set up the definition resolver for this application and user
				Dictionary<string, string> userData = PlatformIntegrationHelpers.UserToDictionary(user);
				Dictionary<string, string> systemData = PlatformIntegrationHelpers.SystemToDictionaryFor(user);
				definitionResolver = new NovaObjects.Definitions.DefinitionResolver(
					application,
					userData,
					systemData);
//				definitionResolver = new InteractionDesignerCommon.ApplicationContent.Objects.Definitions.ValueResolvers.DefinitionValueResolver(
//					application,
//					new PlatformIntegrationValueResolver(user));

				// set the traversal rule
				moduleComponentTraversal.TraversalRule = TraversalRule;

				// go
				module.AllComponents.ToList().ForEach(kv =>
				{
					moduleComponentTraversal.Traverse(kv.Value);
				});
				
			}
			catch
			{
				throw;
			}
		}

		private bool ConditionBlockProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ConditionBlock cb = moduleComponent as NovaObjects.ModuleComponents.ConditionBlock;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova ConditionBlock module component");
				Debug.Assert(cb != null, string.Format("Attempted to process a Nova module component of type {0} as a ConditionBlock", moduleComponent.GetType().Name));
				Debug.Assert(cb.Condition != null, "Attempted to process a Nova ConditionBlock whose Condition is null.");

				Console.WriteLine(string.Format("Processing ConditionBlock {0}", cb.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool GoToProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.GoTo gt = moduleComponent as NovaObjects.ModuleComponents.GoTo;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova GoTo module component");
				Debug.Assert(gt != null, string.Format("Attempted to process a Nova module component of type {0} as a GoTo", moduleComponent.GetType().Name));
				Debug.Assert(gt.Target != null, "Attempted to process a Nova GoTo component whose Target is null.");
				Debug.Assert(gt.Target.Module != null, "Attempted to process a Nova GoTo component whose Target has a null Module.");

				Console.WriteLine(string.Format("Processing GoTo {0}", gt.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool LoopBlockProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.LoopBlock lb = moduleComponent as NovaObjects.ModuleComponents.LoopBlock;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova LoopBlock module component");
				Debug.Assert(lb != null, string.Format("Attempted to process a Nova module component of type {0} as a LoopBlock", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing LoopBLock {0}", lb.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ModuleActionProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ModuleAction ma = moduleComponent as NovaObjects.ModuleComponents.ModuleAction;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova ModuleAction module component");
				Debug.Assert(ma != null, string.Format("Attempted to process a Nova module component of type {0} as a ModuleAction", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing ModuleAction {0}", ma.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ModuleCaseProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ModuleCase mc = moduleComponent as NovaObjects.ModuleComponents.ModuleCase;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova ModuleCase module component");
				Debug.Assert(mc != null, string.Format("Attempted to process a Nova module component of type {0} as a ModuleCase", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing ModuleCase {0}", mc.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool NoteProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Note note = moduleComponent as NovaObjects.ModuleComponents.Note;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova Note module component");
				Debug.Assert(note != null, string.Format("Attempted to process a Nova module component of type {0} as a Note", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing Note {0}", note.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool QuestionProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Question q = moduleComponent as NovaObjects.ModuleComponents.Question;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova Question module component");
				Debug.Assert(q != null, string.Format("Attempted to process a Nova module component of type {0} as a Question", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing Question {0}", q.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ScriptSnippetProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ScriptSnippet ss = moduleComponent as NovaObjects.ModuleComponents.ScriptSnippet;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova ScriptSnippet module component");
				Debug.Assert(ss != null, string.Format("Attempted to process a Nova module component of type {0} as a ScriptSnippet", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing ScriptSnippet {0}", ss.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool StatementProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Statement s = moduleComponent as NovaObjects.ModuleComponents.Statement;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova Statement module component");
				Debug.Assert(s != null, string.Format("Attempted to process a Nova module component of type {0} as a Statement", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing Statement {0}", s.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool TransferProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Transfer t = moduleComponent as NovaObjects.ModuleComponents.Transfer;

				Debug.Assert(moduleComponent != null, "Attempted to process a null Nova Transfer module component");
				Debug.Assert(t != null, string.Format("Attempted to process a Nova module component of type {0} as a Transfer", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Processing Transfer {0}", t.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ConditionBlockEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ConditionBlock cb = moduleComponent as NovaObjects.ModuleComponents.ConditionBlock;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova ConditionBlock module component");
				Debug.Assert(cb != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a ConditionBlock", moduleComponent.GetType().Name));
				Debug.Assert(cb.Condition != null, "Attempted to enter scope for a Nova ConditionBlock whose Condition is null.");

				Console.WriteLine(string.Format("Entering scope for ConditionBlock {0}", cb.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool GoToEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.GoTo gt = moduleComponent as NovaObjects.ModuleComponents.GoTo;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova GoTo module component");
				Debug.Assert(gt != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a GoTo", moduleComponent.GetType().Name));
				Debug.Assert(gt.Target != null, "Attempted to enter scope for a Nova GoTo component whose Target is null.");
				Debug.Assert(gt.Target.Module != null, "Attempted to enter scope for a Nova GoTo component whose Target has a null Module.");

				Console.WriteLine(string.Format("Entering scope for GoTo {0}", gt.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool LoopBlockEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.LoopBlock lb = moduleComponent as NovaObjects.ModuleComponents.LoopBlock;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova LoopBlock module component");
				Debug.Assert(lb != null, string.Format("Attempted to ener scope for a Nova module component of type {0} as a LoopBlock", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for LoopBLock {0}", lb.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ModuleActionEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ModuleAction ma = moduleComponent as NovaObjects.ModuleComponents.ModuleAction;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova ModuleAction module component");
				Debug.Assert(ma != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a ModuleAction", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for ModuleAction {0}", ma.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ModuleCaseEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ModuleCase mc = moduleComponent as NovaObjects.ModuleComponents.ModuleCase;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova ModuleCase module component");
				Debug.Assert(mc != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a ModuleCase", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for ModuleCase {0}", mc.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool NoteEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Note note = moduleComponent as NovaObjects.ModuleComponents.Note;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova Note module component");
				Debug.Assert(note != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a Note", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for Note {0}", note.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool QuestionEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Question q = moduleComponent as NovaObjects.ModuleComponents.Question;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova Question module component");
				Debug.Assert(q != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a Question", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for Question {0}", q.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ScriptSnippetEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ScriptSnippet ss = moduleComponent as NovaObjects.ModuleComponents.ScriptSnippet;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova ScriptSnippet module component");
				Debug.Assert(ss != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a ScriptSnippet", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for ScriptSnippet {0}", ss.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool StatementEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Statement s = moduleComponent as NovaObjects.ModuleComponents.Statement;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova Statement module component");
				Debug.Assert(s != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a Statement", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for Statement {0}", s.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool TransferEnterScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Transfer t = moduleComponent as NovaObjects.ModuleComponents.Transfer;

				Debug.Assert(moduleComponent != null, "Attempted to enter scope for a null Nova Transfer module component");
				Debug.Assert(t != null, string.Format("Attempted to enter scope for a Nova module component of type {0} as a Transfer", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering scope for Transfer {0}", t.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ConditionBlockLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ConditionBlock cb = moduleComponent as NovaObjects.ModuleComponents.ConditionBlock;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova ConditionBlock module component");
				Debug.Assert(cb != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a ConditionBlock", moduleComponent.GetType().Name));
				Debug.Assert(cb.Condition != null, "Attempted to leave scope for a Nova ConditionBlock whose Condition is null.");

				Console.WriteLine(string.Format("Leaving scope for ConditionBlock {0}", cb.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool GoToLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.GoTo gt = moduleComponent as NovaObjects.ModuleComponents.GoTo;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova GoTo module component");
				Debug.Assert(gt != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a GoTo", moduleComponent.GetType().Name));
				Debug.Assert(gt.Target != null, "Attempted to leave scope for a Nova GoTo component whose Target is null.");
				Debug.Assert(gt.Target.Module != null, "Attempted to leave scope for a Nova GoTo component whose Target has a null Module.");

				Console.WriteLine(string.Format("Leaving scope for GoTo {0}", gt.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool LoopBlockLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.LoopBlock lb = moduleComponent as NovaObjects.ModuleComponents.LoopBlock;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova LoopBlock module component");
				Debug.Assert(lb != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a LoopBlock", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Leaving scope for LoopBLock {0}", lb.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ModuleActionLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ModuleAction ma = moduleComponent as NovaObjects.ModuleComponents.ModuleAction;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova ModuleAction module component");
				Debug.Assert(ma != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a ModuleAction", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Leaving scope for ModuleAction {0}", ma.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ModuleCaseLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ModuleCase mc = moduleComponent as NovaObjects.ModuleComponents.ModuleCase;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova ModuleCase module component");
				Debug.Assert(mc != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a ModuleCase", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Leaving scope for ModuleCase {0}", mc.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool NoteLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Note note = moduleComponent as NovaObjects.ModuleComponents.Note;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova Note module component");
				Debug.Assert(note != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a Note", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Leaving scope for Note {0}", note.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool QuestionLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Question q = moduleComponent as NovaObjects.ModuleComponents.Question;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova Question module component");
				Debug.Assert(q != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a Question", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Leaving scope for Question {0}", q.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool ScriptSnippetLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ScriptSnippet ss = moduleComponent as NovaObjects.ModuleComponents.ScriptSnippet;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova ScriptSnippet module component");
				Debug.Assert(ss != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a ScriptSnippet", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Leaving scope for ScriptSnippet {0}", ss.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool StatementLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Statement s = moduleComponent as NovaObjects.ModuleComponents.Statement;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova Statement module component");
				Debug.Assert(s != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a Statement", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Entering leave for Statement {0}", s.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}

		private bool TransferLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.Transfer t = moduleComponent as NovaObjects.ModuleComponents.Transfer;

				Debug.Assert(moduleComponent != null, "Attempted to leave scope for a null Nova Transfer module component");
				Debug.Assert(t != null, string.Format("Attempted to leave scope for a Nova module component of type {0} as a Transfer", moduleComponent.GetType().Name));

				Console.WriteLine(string.Format("Leaving scope for Transfer {0}", t.ID.ToString()));
			}
			catch
			{
				throw;
			}

			return true;
		}


		private void InitializeModuleComponentTraversal()
		{
			TraversalRule = Nova.Common.ApplicationContent.Algorithms.ModuleComponentTraversalRule.DEPTH_FIRST_PRE_ORDER;
			moduleComponentTraversal = new Nova.Common.ApplicationContent.Algorithms.ModuleComponentGraphTraversal();

			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.ConditionBlock), ConditionBlockProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.GoTo), GoToProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.LoopBlock), LoopBlockProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.ModuleAction), ModuleActionProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.ModuleCase), ModuleCaseProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.Note), NoteProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.Question), QuestionProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.ScriptSnippet), ScriptSnippetProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.Statement), StatementProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.Transfer), TransferProcessor);

			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ConditionBlock), ConditionBlockEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.GoTo), GoToEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.LoopBlock), LoopBlockEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ModuleAction), ModuleActionEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ModuleCase), ModuleCaseEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Note), NoteEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Question), QuestionEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ScriptSnippet), ScriptSnippetEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Statement), StatementEnterScope);
			moduleComponentTraversal.AddEnterScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Transfer), TransferEnterScope);

			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ConditionBlock), ConditionBlockLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.GoTo), GoToLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.LoopBlock), LoopBlockLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ModuleAction), ModuleActionLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ModuleCase), ModuleCaseLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Note), NoteLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Question), QuestionLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ScriptSnippet), ScriptSnippetLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Statement), StatementLeaveScope);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.Transfer), TransferLeaveScope);
		}
	}
}
