using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
    [JsonObject(MemberSerialization.OptIn)]
	public abstract class FlowApplication: Application, IEquatable<FlowApplication>
	{
        #region Constructor
        public FlowApplication()
        : this(null)
        {
        }

        public FlowApplication(IModuleResolver moduleResolver = null)
		:this(null, null, moduleResolver)
		{
		}

		public FlowApplication(string applicationName, string applicationDescription, IModuleResolver moduleResolver)
		:base(applicationName, applicationDescription, moduleResolver)
		{
			this.Flow								= new ModuleReference<FlowModule>(ModuleResolver);
		}
		#endregion

		#region Properties
		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonProperty]
		public	ModuleReference<FlowModule>						Flow										{ get; set; }
        #endregion

        #region Methods

        public virtual void Mark()				{}

		public virtual void Unmark()			{}

		public virtual void Unbind()			{}
        #endregion
        public override void Resolve(IModuleResolver moduleResolver)
        {
            Flow.Resolver = moduleResolver;
            Flow.Resolve();
            base.Resolve(moduleResolver);
        }
        #region IEquatable
        public virtual bool Equals(FlowApplication other)
		{
			return	(base.Equals(other)																																									) &&
					(this.Flow								== null ? other.Flow								== null :this.Flow.Equals(other.Flow)													);
		}
#endregion
	}
}
