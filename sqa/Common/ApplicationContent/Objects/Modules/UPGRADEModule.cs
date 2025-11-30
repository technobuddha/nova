#if UPGRADING
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class UPGRADEModule: Module
	{
		public	UPGRADEModule(Module old)
		{
			this.Name				= old.Name;
			this.ModuleId			= old.ModuleId;
			this.ApplicationId		= old.ApplicationId;
			this.ModuleTags			= old.ModuleTags;
			this.IsTemplate			= old.IsTemplate;
			this.BasedOnTemplate	= old.BasedOnTemplate;
			this.BasedOnCopy		= old.BasedOnCopy;
			this.IsRandom			= old.IsRandom;
		}

		#region Properties
		[JsonIgnore]
		public	override string							Type					{ get { return null; } }
		#endregion
	}
}
#endif