using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.ApplicationContent.Algorithms
{
	/// <summary>
	/// ModuleComponentTraversalRule
	/// Represents the ways in which a graph of ModuleComponents can be traversed.
	/// Depth first pre order will process a node, then process its children
	/// Depth first post order will process a node's children, then the node
	/// Breadth first processes all nodes at a given level within the graph, then process all of their children
	/// </summary>
	public enum ModuleComponentTraversalRule
	{
		DEPTH_FIRST_PRE_ORDER = 0,
		DEPTH_FIRST_POST_ORDER,
		BREADTH_FIRST,
		MODULE_COMPONENT_TRAVERSAL_RULE_COUNT
	}

	/// <summary>
	/// ModuleComponentEnterScopeHandler
	/// A delegate that can be used to specify actions you with to take when the traversal first 
	/// encounters a node, prior to processing either the node or its children
	/// </summary>
	/// <param name="moduleComponent">The module component whose scope is being entered</param>
	/// <returns>True if traversal should continue, false if it should not</returns>
	public delegate bool ModuleComponentEnterScopeHandler(ModuleComponent moduleComponent);

	/// <summary>
	/// ModuleComponentLeaveScopeHandler
	/// A delegate that can be used to specify actions you wish to take when the traversal exits
	/// a node and returns either to its parent or leaves the graph entirely
	/// </summary>
	/// <param name="moduleComponent">The module component whose scope is being left</param>
	/// <returns>True if traversal should continue, false if it should not</returns>
	public delegate bool ModuleComponentLeaveScopeHandler(ModuleComponent moduleComponent);

	/// <summary>
	/// ModuleComponentProcessor
	/// A delegate that can be used to specify actions you wish to take on a particular module component
	/// </summary>
	/// <param name="moduleComponent">The module component to process</param>
	/// <returns>True if traversal should continue, false if it should not</returns>
	public delegate bool ModuleComponentProcessor(ModuleComponent moduleComponent);

	/// <summary>
	/// ModuleComponentChildAccessor
	/// A delegate that can be used to specific how to get the children of a given module component
	/// NB: this should always return a non-null list.  "No children" should be indicated by an empty list,
	/// rather than a null list.
	/// </summary>
	/// <param name="moduleComponent">The module component whose children you want</param>
	/// <returns>A list of module components containing the children of the target module component</returns>
	public delegate List<ModuleComponent> ModuleComponentChildAccessor(ModuleComponent moduleComponent);

	/// <summary>
	/// ModuleComponentGraphTraversal
	/// A general purpose gizmo for traversing graphs of ModuleComponents
	/// Traversal can be depth first pre order, depth first post order, or breadth first (top down only)
	/// Specify actions to be taken for nodes of particular types by adding or removing "handler" delegates
	/// for scope enter, scope exit, processing, and fetching children for ModuleComponents of specific types.
	/// </summary>
	public class ModuleComponentGraphTraversal
	{
		private Dictionary<Type, ModuleComponentEnterScopeHandler> enterScopeHandlers = new Dictionary<Type, ModuleComponentEnterScopeHandler>();
		private Dictionary<Type, ModuleComponentLeaveScopeHandler> leaveScopeHandlers = new Dictionary<Type, ModuleComponentLeaveScopeHandler>();
		private Dictionary<Type, ModuleComponentProcessor> processors = new Dictionary<Type, ModuleComponentProcessor>();
		private Dictionary<Type, ModuleComponentChildAccessor> childAccessors = new Dictionary<Type, ModuleComponentChildAccessor>();

		private bool ok;

		/// <summary>
		/// Initializes a new instance of ModuleComponentGraphTraversal
		/// The default configuration is to process all module components by simply visiting the node and doing nothing.
		/// By default all children of ModuleCase, LoopBlock, and ConditionBlock are traversed.
		/// Any or all aspects of the configuration can be modified post-construction.
		/// </summary>
		public ModuleComponentGraphTraversal()
		{
			SetDefaultConfiguration();
		}

		/// <summary>
		/// Traverse a ModuleComponent graph per the current configuration, beginning with a single root node
		/// </summary>
		/// <param name="moduleComponent">The ModuleComponent that will be the root of the traversal</param>
		/// <returns>True if we traversed the entire graph, else false</returns>
		public bool Traverse(ModuleComponent moduleComponent)
		{
			ok = true;

			try
			{
				if (moduleComponent == null)
				{
					throw new ArgumentNullException(nameof(moduleComponent), "Attempted to traverse module components starting from a null component");
				}

				switch (TraversalRule)
				{
					case ModuleComponentTraversalRule.BREADTH_FIRST:
						ok = BreadthFirstTraversal(moduleComponent);
						break;
					case ModuleComponentTraversalRule.DEPTH_FIRST_POST_ORDER:
						ok = DepthFirstPostOrderTraversal(moduleComponent);
						break;
					case ModuleComponentTraversalRule.DEPTH_FIRST_PRE_ORDER:
						ok = DepthFirstPreOrderTraversal(moduleComponent);
						break;
					default:
						break;
				}
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Traverse a ModuleComponent graph per the current configuration, begining with a list of ModuleComponents
		/// </summary>
		/// <param name="components">The list of module components that will be the root(s) of the traversal</param>
		/// <returns>True if we traversed the entire graph of each item in the list, else false</returns>
		public bool Traverse(List<ModuleComponent> components)
		{
			ok = true;

			try
			{
				if (components == null)
				{
					throw new ArgumentNullException(nameof(components), "Attempted to traverse module components from a null list of components");
				}

				switch (TraversalRule)
				{
					case ModuleComponentTraversalRule.BREADTH_FIRST:
						ok = BreadthFirstTraversal(components);
						break;
					case ModuleComponentTraversalRule.DEPTH_FIRST_POST_ORDER:
						ok = DepthFirstPostOrderTraversal(components);
						break;
					case ModuleComponentTraversalRule.DEPTH_FIRST_PRE_ORDER:
						ok = DepthFirstPreOrderTraversal(components);
						break;
					default:
						break;
				}
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Gets or sets the TraversalRule for the graph traversal
		/// </summary>
		public ModuleComponentTraversalRule TraversalRule { get; set; }

		/// <summary>
		/// Gets or sets the default processor function - applies to ModuleComponents of all types
		/// other than those for which specific processing functions have been defined
		/// </summary>
		public ModuleComponentProcessor DefaultProcessor { get; set; }

		/// <summary>
		/// Gets or sets the default child accessor function - applies to ModuleComponents of all 
		/// types other than those for which specific child accessor functions have been defined
		/// </summary>
		public ModuleComponentChildAccessor DefaultChildAccessor { get; set; }

		/// <summary>
		/// Gets or sets the default enter scope handler function - applies to ModuleComponents of all types
		/// other than those for which specific scope enter functions have been defined
		/// </summary>
		public ModuleComponentEnterScopeHandler DefaultEnterScopeHandler { get; set; }

		/// <summary>
		/// Gets or sets the default leave scope handler function - applies to ModuleComponents of all types
		/// other than those for which specific scope exit functions have been defined
		/// </summary>
		public ModuleComponentLeaveScopeHandler DefaultLeaveScopeHandler { get; set; }

		/// <summary>
		/// Add an enter scope handler function for ModuleComponents of a specific module component type
		/// </summary>
		/// <param name="moduleComponentType">The module component type that this handler will apply to</param>
		/// <param name="enterScopeHandler">The enter scope handler function for the type</param>
		public void AddEnterScopeHandlerFor(Type moduleComponentType, ModuleComponentEnterScopeHandler enterScopeHandler)
		{
			enterScopeHandlers[moduleComponentType] = enterScopeHandler;
		}

		/// <summary>
		/// Remove the enter scope handler function (if any) for a specific module component type.
		/// Entering scope for module components of the specified type will subsequently be handled by the default
		/// enter scope handler function.
		/// </summary>
		/// <param name="moduleComponentType">The module component type whose dedicated scope enter handler should be removed</param>
		public void RemoveEnterScopeHandlerFor(Type moduleComponentType)
		{
			if (enterScopeHandlers.ContainsKey(moduleComponentType)) { enterScopeHandlers.Remove(moduleComponentType); }
		}

		/// <summary>
		/// Add a leave scope handler function for ModuleComponents of a specific module component type
		/// </summary>
		/// <param name="moduleComponentType">The module component type that this handler will apply to</param>
		/// <param name="enterScopeHandler">The leave scope handler function for the type</param>
		public void AddLeaveScopeHandlerFor(Type moduleComponentType, ModuleComponentLeaveScopeHandler leaveScopeHandler)
		{
			leaveScopeHandlers[moduleComponentType] = leaveScopeHandler;
		}

		/// <summary>
		/// Remove the leave scope handler function (if any) for a specific module component type.
		/// Leaving scope for module components of the specified type will subsequently be handled by the default
		/// leave scope handler function.
		/// </summary>
		/// <param name="moduleComponentType">The module component type whose dedicated leave scope handler should be removed</param>
		public void RemoveLeaveScopeHandlerFor(Type moduleComponentType)
		{
			if (leaveScopeHandlers.ContainsKey(moduleComponentType)) { leaveScopeHandlers.Remove(moduleComponentType); }
		}

		/// <summary>
		/// Add a processor function for ModuleComponents of a specific module component type
		/// </summary>
		/// <param name="moduleComponentType">The module component type that this handler will apply to</param>
		/// <param name="enterScopeHandler">The processor function for the type</param>
		public void AddProcessorFor(Type moduleComponentType, ModuleComponentProcessor moduleComponentProcessor)
		{
			processors[moduleComponentType] = moduleComponentProcessor;
		}

		/// <summary>
		/// Remove the processor function (if any) for a specific module component type.
		/// Processing module components of the specified type will subsequently be handled by the default processor function.
		/// </summary>
		/// <param name="moduleComponentType">The module component type whose dedicated processor should be removed</param>
		public void RemoveProcessorFor(Type moduleComponentType)
		{
			if (processors.ContainsKey(moduleComponentType)) { processors.Remove(moduleComponentType); }
		}

		/// <summary>
		/// Add a child accessor for ModuleComponents of a specific module component type
		/// </summary>
		/// <param name="moduleComponentType">The module component type that this handler will apply to</param>
		/// <param name="enterScopeHandler">The child accessor for the type</param>
		public void AddChildAccessorFor(Type moduleComponentType, ModuleComponentChildAccessor moduleComponentChildAccessor)
		{
			childAccessors[moduleComponentType] = moduleComponentChildAccessor;
		}

		/// <summary>
		/// Remove the child accessor (if any) for a specific module component type.
		/// Accessing child components of the specified type will subsequently be handled by the default child accessor.
		/// </summary>
		/// <param name="moduleComponentType">The module component type whose dedicated child accessor should be removed</param>
		public void RemoveChildAccessor(Type moduleComponentType)
		{
			if (childAccessors.ContainsKey(moduleComponentType)) { childAccessors.Remove(moduleComponentType); }
		}

		/// <summary>
		/// Traverse a graph of ModuleComponent instances, from a single root instance, depth-first post-order  
		/// </summary>
		/// <param name="moduleComponent">The root module component for the traversal</param>
		/// <returns>True if the whole graph was traversed, otherwise false</returns>
		private bool DepthFirstPostOrderTraversal(ModuleComponent moduleComponent)
		{
			try
			{
				List<ModuleComponent> children = ChildrenFor(moduleComponent);

				ok = ok && EnterScope(moduleComponent);

				children.ForEach(child =>
				{
					ok = ok && DepthFirstPostOrderTraversal(child);
				});

				ok = ok && Process(moduleComponent);
				ok = ok && LeaveScope(moduleComponent);
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Traverse a graph of ModuleComponent instances, from an initial list of instances, depth-first post-order
		/// </summary>
		/// <param name="components">The list of module components that are the roots of the traversal</param>
		/// <returns>True if the whole graph was traversed for all components in the list, otherwise false</returns>
		private bool DepthFirstPostOrderTraversal(List<ModuleComponent> components)
		{
			try
			{
				components.ForEach(component =>
				{
					ok = ok && DepthFirstPostOrderTraversal(component);
				});
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Traverse a graph of ModuleComponent instances, starting from a single root instance, depth-first pre-order
		/// </summary>
		/// <param name="moduleComponent">The module component that is the root of the traversal</param>
		/// <returns>True if the whole graph was traversed, otherwise false</returns>
		private bool DepthFirstPreOrderTraversal(ModuleComponent moduleComponent)
		{
			try
			{
				List<ModuleComponent> children = ChildrenFor(moduleComponent);

				ok = ok && EnterScope(moduleComponent);
				ok = ok && Process(moduleComponent);

				children.ForEach(child =>
				{
					ok = ok && DepthFirstPreOrderTraversal(child);
				});

				ok = ok && LeaveScope(moduleComponent);
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Traverse a graph of ModuleComponent instances, from an initial list of components, depth-first pre-order
		/// </summary>
		/// <param name="components">The list of components that are the roots for each traversal</param>
		/// <returns>True if the whole graph was traversed for all components in the list, otherwise false</returns>
		private bool DepthFirstPreOrderTraversal(List<ModuleComponent> components)
		{
			try
			{
				components.ForEach(component =>
				{
					ok = ok && DepthFirstPreOrderTraversal(component);
				});
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Traverse a graph of ModuleComponent instances breadth-first by level, beginning with a single root instance
		/// </summary>
		/// <param name="moduleComponent">The root instance for the traversal</param>
		/// <returns>True if the whole graph is traversed, otherwise false</returns>
		private bool BreadthFirstTraversal(ModuleComponent moduleComponent)
		{
			try
			{
				List<ModuleComponent> components = new List<ModuleComponent>();
				components.Add(moduleComponent);
				ok = ok && BreadthFirstTraversal(components);
			}
			catch
			{
				throw;
			}

			return ok;
		}

		/// <summary>
		/// Traverse a graph of ModuleComponent instances breadth-first by level, beginning with an initial list of instances
		/// </summary>
		/// <param name="thislevel">The list of components that make up the top-most level of instances for the traversal</param>
		/// <returns>True if the whole graph is traversed, otherwise false</returns>
		private bool BreadthFirstTraversal(List<ModuleComponent> thislevel)
		{
			try
			{
				List<ModuleComponent> nextlevel = new List<ModuleComponent>();

				thislevel.ForEach(component =>
				{
					ok = ok && Process(component);
					nextlevel.AddRange(ChildrenFor(component));
				});

				if (nextlevel != null && nextlevel.Count > 0)
				{
					ok = ok && BreadthFirstTraversal(nextlevel);
				}
			}
			catch
			{
				throw;
			}

			return ok;
		}


		/// <summary>
		/// Process a single ModuleComponent instance
		/// If there is a dedicated processor function for the actual type of the component, use it.
		/// Otherwise, use the default processor function.
		/// </summary>
		/// <param name="moduleComponent">The module component to process</param>
		/// <returns>True if traversal should continue, false if it should halt</returns>
		private bool Process(ModuleComponent moduleComponent)
		{
			Type t = moduleComponent.GetType();
			return processors.ContainsKey(t) ? processors[t](moduleComponent) : DefaultProcessor(moduleComponent);
		}

		/// <summary>
		/// Get the children (if any) of a ModuleComponent instance
		/// If there is a dedicated child accessor for the actual type of the component, use it.
		/// Otherwise, use the default child accessor.
		/// </summary>
		/// <param name="moduleComponent">The module component whose children (if any) should be returned.</param>
		/// <returns>True if traversal should continue, false if it should halt</returns>
		private List<ModuleComponent> ChildrenFor(ModuleComponent moduleComponent)
		{
			Type t = moduleComponent.GetType();
			return childAccessors.ContainsKey(t) ? childAccessors[t](moduleComponent) : DefaultChildAccessor(moduleComponent);
		}

		/// <summary>
		/// Respond to entering the scope of a ModuleComponent instance.
		/// "Entering the scope" means we have reached that instance in the graph traversal.
		/// If there is a dedicated enter scope function for the actual type of the component, use it.
		/// Otherwise, use the default enter scope function.
		/// </summary>
		/// <param name="moduleComponent">The module component whose scope we have entered</param>
		/// <returns>True if traversal should continue, false if it should halt</returns>
		private bool EnterScope(ModuleComponent moduleComponent)
		{
			Type t = moduleComponent.GetType();
			return enterScopeHandlers.ContainsKey(t) ? enterScopeHandlers[t](moduleComponent) : DefaultEnterScopeHandler(moduleComponent);
		}

		/// <summary>
		/// Respond to leaving the scope of a ModuleComponent instance.
		/// "Leaving the scope" means we are returning to the point in the graph traversal that we were
		/// at immediately before entering the scope.  In general that means returning to its parent
		/// node, or leaving the graph entirely.
		/// If there is a dedicated leave scope function for the actual type of the component, use it.
		/// Otherwise, use the default leave scope function.
		/// </summary>
		/// <param name="moduleComponent">The module component whose scope we have left</param>
		/// <returns>True if traversal should continue, false if it should halt</returns>
		private bool LeaveScope(ModuleComponent moduleComponent)
		{
			Type t = moduleComponent.GetType();
			return leaveScopeHandlers.ContainsKey(t) ? leaveScopeHandlers[t](moduleComponent) : DefaultLeaveScopeHandler(moduleComponent);
		}

		/// <summary>
		/// The default child accessor for module components of type ConditionBlock.
		/// A ConditionBlock's children are accessed via its ConditionContents property.
		/// </summary>
		/// <param name="moduleComponent">The ConditionBlock instance whose children should be returned.</param>
		/// <returns>A list of module components containing the children of the ConditionBlock</returns>
		private List<ModuleComponent> DefaultConditionBlockChildAccessor(ModuleComponent moduleComponent)
		{
			List<ModuleComponent> children = new List<ModuleComponent>();
			ConditionBlock cb = moduleComponent as ConditionBlock;
			if (cb != null && cb.ConditionContents != null)
				children.AddRange(cb.ConditionContents);
			return children;
		}

		/// <summary>
		/// The default child accessor for module components of type LoopBlock.
		/// A LoopBlock's children are accessed via its LoopContents property.
		/// </summary>
		/// <param name="moduleComponent">The LoopBlock instance whose children should be returned.</param>
		/// <returns>A list of module components containing the children of the LoopBlock</returns>
		private List<ModuleComponent> DefaultLoopBlockChildAccessor(ModuleComponent moduleComponent)
		{
			List<ModuleComponent> children = new List<ModuleComponent>();
			LoopBlock lb = moduleComponent as LoopBlock;
			if (lb != null && lb.LoopContents != null)
				children.AddRange(lb.LoopContents);
			return children;
		}

		/// <summary>
		/// The default child accessor for module components of type ModuleCase.
		/// A ModuleCase's children are accessed via its When and Otherwise properties.
		/// </summary>
		/// <param name="moduleComponent">The ModuleCase instance whose children should be returned.</param>
		/// <returns>A list of module components containing the children of the ModuleCase</returns>
		private List<ModuleComponent> DefaultModuleCaseChildAccessor(ModuleComponent moduleComponent)
		{
			List<ModuleComponent> children = new List<ModuleComponent>();
			ModuleCase mcase = moduleComponent as ModuleCase;
			if (mcase != null)
			{
				mcase.InitConditions();
				if (mcase.When != null) { children.AddRange(mcase.When); }
				if (mcase.Otherwise != null) { children.AddRange(mcase.Otherwise); }
			}
			return children;
		}


		/// <summary>
		/// Set the traversal to its default configuration:
		/// - TraversalRule is DEPTH_FIRST_PRE_ORDER
		/// - default scope entry does nothing and returns true
		/// - default scope exit does nothing and returns true
		/// - default processor does nothing and returns true
		/// - default child accessor returns an empty list
		/// - dedicated child accessors for ConditionBlock, LoopBlock, and ModuleCase are defined
		/// </summary>
		private void SetDefaultConfiguration()
		{
			TraversalRule = ModuleComponentTraversalRule.DEPTH_FIRST_PRE_ORDER;
			DefaultProcessor = (ModuleComponent mc) => { return true; };
			DefaultChildAccessor = (ModuleComponent mc) => { return new List<ModuleComponent>(); };
			DefaultEnterScopeHandler = (ModuleComponent mc) => { return true; };
			DefaultLeaveScopeHandler = (ModuleComponent mc) => { return true; };

			childAccessors.Add(typeof(ConditionBlock), DefaultConditionBlockChildAccessor);
			childAccessors.Add(typeof(SelectConditionBlock), DefaultConditionBlockChildAccessor);	// Reminder: SelectConditionBlock is a subclass of ConditionBlock. This exists because the childAccessors list is type specific.
			childAccessors.Add(typeof(LoopBlock), DefaultLoopBlockChildAccessor);
			childAccessors.Add(typeof(ModuleCase), DefaultModuleCaseChildAccessor);
			childAccessors.Add(typeof(ModuleSelect), DefaultModuleCaseChildAccessor);	// Reminder: Select is a subclass of ModuleCase. This exists because the childAccessors list is type specific.
		}
	}
}