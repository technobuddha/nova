using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[EntitySourceMaker(typeof(ComponentModuleEntitySourceMaker))]
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class ComponentModule : Module
	{
		#region Constructors
		public ComponentModule()
		: this(DefaultName, null)
		{
		}
		public ComponentModule(int? moduleId = null)
		:this(DefaultName, moduleId)
		{
		}

		public ComponentModule(string moduleName, int? moduleId, int? applicationID = null)
		:base(moduleName, moduleId, applicationID)
		{
			this.Components			= new Dictionary<string, List<ModuleComponent>>();
		}
		#endregion

		#region Properties
		//!!!PENDING: Get children from this
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, List<ModuleComponent>>				Components					{ get; set; }

		[JsonIgnore]
		public override	Dictionary<string, List<ModuleComponent>>		AllComponents
		{
			get
			{
				Dictionary<string, List<ModuleComponent>>	dict = new Dictionary<string, List<ModuleComponent>>();
				foreach(string language in this.Components.Keys)
				{
					dict.Add(language, new List<ModuleComponent>(this.Components[language]));
				}
				return dict;
			}
		}
		#endregion

		#region Methods
		public virtual List<string> Labels()
		{
			List<string>	labels = new List<string>();
			foreach(List<ModuleComponent> lmc in this.Components.Values)
			{
				GetLabels(lmc, ref labels);
			}

			return labels;
		}

		private void GetLabels(List<ModuleComponent> components, ref List<string> labels)
		{
			if(components != null)
			{
				foreach(ModuleComponent component in components)
				{
					if(component is Question)
					{
						labels.Add((component as Question).QuestionLabel);
					}
					else
					if(component is Transfer)
					{
						labels.Add((component as Transfer).TransferLabel);
					}
					else
					if(component is ConditionBlock)
					{
						GetLabels((component as ConditionBlock).ConditionContents, ref labels);
					}
					else
					if(component is LoopBlock)
					{
						GetLabels((component as LoopBlock).LoopContents, ref labels);
					}
					else
					if(component is ModuleCase)
					{
						foreach(ConditionBlock cb in (component as ModuleCase).When)
						{
							GetLabels(cb.ConditionContents, ref labels);
						}
						GetLabels((component as ModuleCase).Otherwise, ref labels);
					}
				}
			}
		}

		public override void RemoveLanguage(string language)
		{
			base.RemoveLanguage(language);

			this.Components.Remove(language);
		}
		#endregion

		#region IEquatable
		public bool Equals(ComponentModule other)
		{
			return	(other != null && base.Equals(other)																							) &&
					(this.Components		== null ? other.Components			== null : this.Components.Equal(other.Components)					);
		}
		#endregion
	}
}
