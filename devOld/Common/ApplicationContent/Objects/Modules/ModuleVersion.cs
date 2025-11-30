using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ModuleVersion: IEquatable<ModuleVersion>
	{
		#region Constructors
		public ModuleVersion()
			:this(default(string), default(int), default(int), default(DateTime))
		{
		}

		public ModuleVersion(string moduleName, int objectId, int version, DateTime modifiedDate)
		{
			this.Name		= moduleName;
			this.ObjectId		= objectId;
			this.Version		= version;
			this.ModifiedDate	= modifiedDate;
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	string		Name					{ get; set; }

		[JsonProperty]
		public	int			ObjectId				{ get; set; }

		[JsonProperty]
		public	int			Version					{ get; set; }

		[JsonProperty]
		public	DateTime	ModifiedDate			{ get; set; }
		#endregion

		#region IEquatable
		public bool Equals(ModuleVersion other)
		{
			return other != null &&
				(this.Name	== null ? other.Name	== null :this.Name.Equals(other.Name))		&&
				(this.ObjectId.Equals(other.ObjectId))																	&&
				(this.Version.Equals(other.Version))																	&&
				(this.ModifiedDate.Equals(other.ModifiedDate));
		}
		#endregion
	}
}
