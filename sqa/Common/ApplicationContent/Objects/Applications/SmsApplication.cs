using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public class SmsApplication : FlowApplication
	{
		#region Constructors
		public SmsApplication()
		: this(null)
		{
		}
		public SmsApplication(IModuleResolver moduleResolver = null)
		:this(null, null, moduleResolver)
		{
		}

		public SmsApplication(string applicationName, string applicationDescription, IModuleResolver moduleResolver)
		:base(applicationName, applicationDescription, moduleResolver)
		{
			this.Modules	= new List<ModuleReference<SmsModule>>();
		}
		#endregion

		#region Properties
		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonProperty]
		public	List<ModuleReference<SmsModule>>					Modules										{ get; set; }

		[JsonIgnore]
		public override string										ModuleType									{ get { return "smsModule"; } }

		[JsonIgnore]
		public override string										ApplicationType								{ get { return "smsApplication"; } }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public	PromptList											Stop										{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public	PromptList											Help										{ get; set; }

		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonIgnore]
		public	override IList<IModuleReference>					AllModules
		{
			get
			{
				IList<IModuleReference>	list	= new List<IModuleReference>();

				list.Add(this.Flow);
				foreach(IModuleReference module in this.Modules) list.Add(module);
				return list;
			}
		}
		#endregion

		#region Methods

		public override bool ModuleDeleted(int moduleId)
		{
			// cannot delete Flow, Inbound or Outbound
			for (int i = 0; i < this.Modules.Count; i++)
			{
				if (this.Modules[i].Reference == moduleId)
				{
					this.Modules.RemoveAt(i);
					return true;
				}
			}
			return false;
		}

		public override void Mark()			{}

		public override void Unmark()		{}

		public override void Unbind()		{}
#endregion

#region IEquatable
		public bool Equals(SmsApplication other)
		{
			return	(base.Equals(other)																														) &&
					(this.Modules	== null ? other.Modules	== null  : this.Modules.EqualsList(other.Modules)	);
		}
#endregion
	}
}
