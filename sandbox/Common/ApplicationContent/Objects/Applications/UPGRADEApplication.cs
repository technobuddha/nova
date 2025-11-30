#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Newtonsoft.Json;
using System.Collections.Generic;

using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class UPGRADEApplication: Application
	{
		public UPGRADEApplication(Application old)
		{
			this.Name				= old.Name;
			this.ApplicationId		= old.ApplicationId;
			this.DirectoryId		= old.DirectoryId;
			this.Description		= old.Description;
			this.PopulationType		= old.PopulationType;
			this.VersionManifest	= old.VersionManifest;
			this.Definitions		= old.Definitions;
			this.IsRandom			= old.IsRandom;
			this.Languages			= old.Languages;
			this.DefaultLanguage	= old.DefaultLanguage;
		}

#region Properties
		[JsonIgnore]
		public override string									ModuleType									{ get { return null; } }
#endregion

	}
}
#endif
