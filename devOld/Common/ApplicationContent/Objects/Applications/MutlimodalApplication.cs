using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
    //NOTE: Currently not supporting EntityVersionComparison

    [JsonObject(MemberSerialization.OptIn)]
	public class MultimodalApplication : Application
	{
        #region Constructors
        public MultimodalApplication()
        : this(null)
        {
        }
        public MultimodalApplication(IModuleResolver moduleResolver = null)
		:this(null, null, moduleResolver)
		{
		}

		public MultimodalApplication(string applicationName, string applicationDescription, IModuleResolver moduleResolver)
		:base(applicationName, applicationDescription, moduleResolver)
		{
		}
		#endregion

		#region Properties
		[JsonProperty]
		public Dictionary<string, int>				ApplicationReferences		{ get; set; }

		[JsonProperty]
		public Dictionary<string, Application>		Applications				{ get; set; }

		[JsonIgnore]
		public override string						ModuleType					{ get { return null; } }

		[JsonIgnore]
		public override string						ApplicationType				{ get { return null; } }
		#endregion

		#region IEquatable
		public bool Equals(MultimodalApplication other)
		{
			return other != null && base.Equals(other);
		}
		#endregion
	}
}
