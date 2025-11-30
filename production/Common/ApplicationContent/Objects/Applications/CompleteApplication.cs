using System;
using System.Collections.Generic;
using System.Runtime.Serialization;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[EntitySourceMaker(typeof(CompleteApplicationEntitySourceMaker))]
	[DifferenceDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class CompleteApplication: IEquatable<CompleteApplication>, IModuleResolver
	{
		#region Constructors

		public CompleteApplication()
		{
			this.Modules	= new Dictionary<int, Module>();
		}

		public CompleteApplication(Application application) : this()
		{
			this.Application = application;
			Application.Resolve(application.ModuleResolver);
			foreach (IModuleReference mr in this.Application.AllModules)
				this.Modules.Add(mr.Reference, mr.Module);
		}

		public CompleteApplication(Application application, IEnumerable<Module> modules)
		:this()
		{
			this.Application	= application;

			foreach(Module module in modules)
			{
				this.Modules.Add(module.ModuleId, module);
			}
		}

#endregion Constructors

#region Properties
		[JsonProperty]
		public	Application										Application							{ get; private set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<int, Module>							Modules								{ get; private set; }
		#endregion Properties

		#region Methods
		[OnSerializing]
		private void OnSerializingMethod(StreamingContext context)
		{
			foreach(IModuleReference mr in this.Application.AllModules)
			{
				mr.Resolver	= this;
				mr.Resolve();
			}
		}

		[OnDeserialized]
		private void OnDeserializedMethod(StreamingContext context)
		{
			foreach(IModuleReference mr in this.Application.AllModules)
			{
				mr.Resolver	= this;
				mr.Resolve();
			}

			foreach(Module m in this.Modules.Values)
			{
				foreach(string language in m.AllComponents.Keys)
				{
					foreach(ModuleComponent mc in m.AllComponents[language])
						ResolveModuleComponent(mc, language);
				}
			}
		}

		private	void ResolveModuleComponent(ModuleComponent component, string language)
		{
			if(component is LoopBlock)
			{
				foreach(ModuleComponent mc in (component as LoopBlock).LoopContents)
					ResolveModuleComponent(mc, language);
			}
			else
			if(component is ConditionBlock)
			{
				foreach(ModuleComponent mc in (component as ConditionBlock).ConditionContents)
					ResolveModuleComponent(mc, language);
			}
			else
			if(component is ModuleCase)
			{
				ModuleCase mcase = component as ModuleCase;
/* Consider this documentation. 
 * This is not added because its unnecessary right now because ResolveModuleComponent does not look at Conditions.
 * If it is modified to support conditions, please include this.
				mcase.InitConditions();
*/			

				if(mcase.When != null)
				{
					foreach(ConditionBlock cb in mcase.When)
						ResolveModuleComponent(cb, language);
				}

				if(mcase.Otherwise != null)
				{
					foreach(ModuleComponent mc in mcase.Otherwise)
						ResolveModuleComponent(mc, language);
				}
			}
			else
			if(component is GoTo)
			{
				if (((GoTo)component).Target != null)
					(component as GoTo).Target.Resolver	= this;
			}
			else
			if(component is ModuleAction)
			{
				if (((ModuleAction)component).Target != null)
					(component as ModuleAction).Target.Resolver	= this;
			}
		}
		#endregion

		#region IModuleResolver
		public	Module											Load(int reference)
		{
			if(this.Modules.ContainsKey(reference))
				return this.Modules[reference];
			else
				return null;
		}
#endregion IModuleResolver

#region IEquatable
		public bool												Equals(CompleteApplication other)
		{
			return	this.Application.Equals(other.Application) && this.Modules.EqualsDictionary(other.Modules);
		}
#endregion IEquatable
	}
}
