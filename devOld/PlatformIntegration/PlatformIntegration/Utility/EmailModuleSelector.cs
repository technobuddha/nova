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
	/// EmailModuleSelector
	/// Used to navigate through the module components in the Flow module of a Nova email application to select
	/// the email module to use for generating a Nova email outreach.
	/// Requires an ElizaUsers user for context in resolving values and evaluating conditions found in the
	/// module component collection - intended for use by Metras or other runtime that knows about ElizaUsers lib.
	/// </summary>
	public class EmailModuleSelector
	{
		private NovaAlgorithms.ModuleComponentGraphTraversal moduleComponentTraversal;
		//private NovaObjects.Definitions.ValueResolvers.DefinitionValueResolver definitionResolver;
		private NovaObjects.Definitions.DefinitionResolver definitionResolver;
		private NovaObjects.Modules.EmailModule emailModule;
		private Stack<bool> conditionEvaluationResults;

		/// <summary>
		/// Initializes a new instance of EmailModuleSelector
		/// </summary>
		public EmailModuleSelector()
		{
			InitializeModuleComponentTraversal();
			conditionEvaluationResults = new Stack<bool>();
		}

		/// <summary>
		/// SelectEmailModuleFor
		/// Traverses the module components in the Flow module of a Nova EmailApplication
		/// Users an ElizaUsers user along with the application itself to resolve values and evaluate conditions
		/// found in the module components collection.
		/// Based on the commanding found in the Flow module, evaluated in the context of the application and user,
		/// selects a single EmailModule to use in generating a Nova email outreach.
		/// </summary>
		/// <param name="application">The application which contains the email module to use.</param>
		/// <param name="user">A user to provide context for resolving values and evaluating conditions.</param>
		/// <returns></returns>
		public NovaObjects.Modules.EmailModule SelectEmailModuleFor(NovaObjects.Applications.EmailApplication application, User user)
		{
			try
			{
				// preconditions 
				// application and user can't be null
				if (application == null)
					throw new ArgumentNullException(nameof(application), "Attempted to select an email module for a user from a null email application");
				if (user == null)
					throw new ArgumentNullException(nameof(user), "Attempted to select an email module from an email application for a null user");

				// application has to have a flow module
				if (application.Flow == null)
					throw new ArgumentException("Attempted to select an email module from an email application with a null flow module reference", nameof(application));
				if (application.Flow.Module == null)
					throw new ArgumentException("Attempted to select an email module from an email application with a null flow module", nameof(application));

				// clear the email module
				emailModule = null;

				// get the user data in the form of a dictionary
				Dictionary<string, string> userData = PlatformIntegrationHelpers.UserToDictionary(user);
				Dictionary<string, string> systemData = PlatformIntegrationHelpers.SystemToDictionaryFor(user);

				// set up the definition resolver for this application and user
				definitionResolver = new NovaObjects.Definitions.DefinitionResolver(application, userData, systemData);
//				definitionResolver = new InteractionDesignerCommon.ApplicationContent.Objects.Definitions.ValueResolvers.DefinitionValueResolver(
//					application,
//					new PlatformIntegrationValueResolver(user));

				// traverse the components in the flow module to find the email module to process
				// see the processor functions for ConditionBlocks and GoTo for details
				moduleComponentTraversal.Traverse(application.Flow.Module.Components);
				
				// return the emailModule (potentially null)
				return emailModule;
			}
			catch
			{
				throw;
			}
		}

		/// <summary>
		/// ConditionBlockProcessor
		/// A function used in the context of ModuleComponentGraphTraversal to evaluate a condition and cache the result
		/// for subsequent use in selecting the email module to use for generating the Nova email outreach.
		/// </summary>
		/// <param name="moduleComponent">The ConditionBlock module component.</param>
		/// <returns>True if traversal should continue after the evaluation, otherwise false.</returns>
		private bool ConditionBlockProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				NovaObjects.ModuleComponents.ConditionBlock cb = moduleComponent as NovaObjects.ModuleComponents.ConditionBlock;

				if (moduleComponent == null)
					throw new ArgumentNullException(nameof(moduleComponent), "Attempted to process a null component as a condition block");
				if (cb == null)
					throw new ArgumentException(nameof(moduleComponent), string.Format("Attempted to process a Nova module component of type {0} as a ConditionBlock", moduleComponent.GetType().Name));
				if (cb.Condition == null)
					throw new ArgumentException(nameof(moduleComponent),"Attempted to process a Nova ConditionBlock whose Condition is null.");

				// if we encounter this condition block within the scope of another condition block, see if the condition for
				// the outer block evaluated to false - if so, push false on the stack.  otherwise push the value of evaluating
				// this block's condition on the stack.  what we want is for a condition that evaluates to false to apply to all
				// processing within its scope, even if inner conditions evaluate to true.
				bool lastConditionEvaluationResult = conditionEvaluationResults.Count > 0 ? conditionEvaluationResults.Peek() : true;
				conditionEvaluationResults.Push(lastConditionEvaluationResult && cb.Condition.Evaluate(definitionResolver));
			}
			catch
			{
				throw;
			}

			return true;
		}

		/// <summary>
		/// ConditionBlockLeaveScope
		/// A function used in the context of ModuleComponentGraphTraversal to manage the scope of a condition's true or false value.
		/// The result of evaluating a condition should only apply to components that are within the scope of its ConditionBlock, i.e.
		/// directly or indirectly among its children.  When we leave the condition block in the process of traversing the module
		/// component graph, remove the result of evaluating its condition from the stack so that the result of evaluating it is not
		/// applied to other components that are outside of its scope.
		/// </summary>
		/// <param name="moduleComponent"></param>
		/// <returns></returns>
		private bool ConditionBlockLeaveScope(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			try
			{
				conditionEvaluationResults.Pop();
			}
			catch
			{
				throw;
			}

			return true;
		}

		/// <summary>
		/// GoToProcessor
		/// A function used in the context of ModuleComponentGraphTraversal to decide if this GoTo instance's target
		/// is the module we want to use in generating a Nova email outreach.
		/// </summary>
		/// <param name="moduleComponent">The GoTo module component whose target we may want to use.</param>
		/// <returns>True if the traversal should continue, otherwise false.</returns>
		private bool GoToProcessor(NovaObjects.ModuleComponents.ModuleComponent moduleComponent)
		{
			bool ok = true;

			try
			{
				// precondition - if we get to this GoTo component within the scope of ConditionBlock
				// whose condition evaluated to false, skip it and return true to continue the traversal.
				if (conditionEvaluationResults.Count > 0 && conditionEvaluationResults.Peek() == false)
				{
					return true;
				}

				NovaObjects.ModuleComponents.GoTo gt = moduleComponent as NovaObjects.ModuleComponents.GoTo;

				if (moduleComponent == null)
					throw new ArgumentNullException(nameof(moduleComponent), "Attempted to process a null component as a GoTo component");
				if (gt == null)
					throw new ArgumentException(nameof(moduleComponent), string.Format("Attempted to process a Nova module component of type {0} as a GoTo component", moduleComponent.GetType().Name));
				if (gt.Target == null)
					throw new ArgumentException(nameof(moduleComponent), "Attempted to process a Nova GoTo component whose Target is null.");
				if (gt.Target.Module == null)
					throw new ArgumentException(nameof(moduleComponent), "Attempted to process a Nova GoTo component whose Target has a null Module.");

				// we are either in the scope of a condition block whose condition evaluated to true,
				// or this GoTo instance is not in the scope of a condition at all.  if this component's
				// target module is an EmailModule, we will use it to generate the Nova email outreach.
				// try to get the module from the GoTo target as an email module.
				emailModule = gt.Target.Module as NovaObjects.Modules.EmailModule;

				// if the module is an email module, we're good - return false to halt the traversal
				// if it is not, return true to continue the traversal
				ok = (emailModule == null) ? true : false;
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Initialize the default configuration for traversing a Flow module's module components to search for 
		/// an EmailModule to use for generating a Nova email outreach.
		/// The configuration is:
		/// -  traverse the graph depth-first, pre-order so that we evaluate conditions before the condition contents
		/// -  process ConditionBlocks by evaluating their conditions and caching the results
		/// -  handle the leave scope event for ConditionBlocks to pop their condition evaluation result off the stack
		/// -  process GoTos by grabbing their target modules if we aren't in the scope of a condition that evaluated 
		///    to false, and the module is an EmailModule
		/// </summary>
		private void InitializeModuleComponentTraversal()
		{
			moduleComponentTraversal = new Nova.Common.ApplicationContent.Algorithms.ModuleComponentGraphTraversal();
			moduleComponentTraversal.TraversalRule = NovaAlgorithms.ModuleComponentTraversalRule.DEPTH_FIRST_PRE_ORDER;
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.ConditionBlock), ConditionBlockProcessor);
			moduleComponentTraversal.AddProcessorFor(typeof(NovaObjects.ModuleComponents.GoTo), GoToProcessor);
			moduleComponentTraversal.AddLeaveScopeHandlerFor(typeof(NovaObjects.ModuleComponents.ConditionBlock), ConditionBlockLeaveScope);
		}
	}
}
