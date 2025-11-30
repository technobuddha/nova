using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using System.Collections.Generic;
using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
    [EntitySourceMaker(typeof(FlowModuleEntitySourceMaker))]
	[JsonObject(MemberSerialization.OptIn)]
    public class FlowModule : Module
	{
        #region Constructors
        public FlowModule()
            : this(DefaultName, null)
        {
        }
        public FlowModule(int? moduleId = null)
			:this(DefaultName, moduleId)
		{
		}

		public FlowModule(int? moduleId, int? applicationID)
			:this(DefaultName, moduleId, applicationID)
		{
		}

		public FlowModule(string moduleName, int? moduleId, int? applicationID = null)
			:base(moduleName, moduleId, applicationID)
		{
			this.Components		= new List<ModuleComponent>();
			this.ApplicationId	= applicationID;	//!!DUPLICATE. Base class does this.
		}
		#endregion

		#region Static Fields
		public	new static readonly string	DefaultName					= "[Flow Module]";

		public	new static readonly string	ModuleType					= "flowModule";
		#endregion

		#region Properties
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<ModuleComponent>										Components				{ get; set; }

		[JsonIgnore]
		public	override string												Type					{ get { return ModuleType; } }

		[JsonIgnore]
		public	override Dictionary<LanguageCode, List<ModuleComponent>>	AllComponents
		{
			get
			{
				if(this.Components == null) this.Components = new List<ModuleComponent>();

				return new Dictionary<LanguageCode, List<ModuleComponent>>{ { "*", new List<ModuleComponent>(this.Components) } };
			}
		}
		#endregion

		#region IEquatable
		public bool Equals(FlowModule other)
		{
			return other != null && base.Equals(other);
		}
		#endregion
	}
}
