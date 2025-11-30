using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
    [JsonObject(MemberSerialization.OptIn)]
    public class SmsModule : ComponentModule
	{
        #region Constructors
        public SmsModule()
            : this(DefaultName, null)
        {
        }
        public SmsModule(int? moduleId = null)
			:this( DefaultName, moduleId)
		{
		}

		public SmsModule(string moduleName, int? moduleId)
			:base( moduleName, moduleId)
		{
		}
#endregion

#region Static Fields
		public	new static readonly string		DefaultName				= "[Sms Module]";

		public	new static readonly string		ModuleType				= "smsModule";
#endregion

#region Properties
		[JsonIgnore]
		public	override string					Type					{ get { return ModuleType; } }
#endregion

#region IEquatable
		public bool Equals(SmsModule other)
		{
			return other != null && base.Equals(other);
		}
#endregion
	}
}
