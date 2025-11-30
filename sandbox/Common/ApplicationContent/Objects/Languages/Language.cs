using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Languages
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Language: IEquatable<Language>
	{
		#region Constructor
		public Language()
		{
			this.Name	= null;
			this.Code	= null;
		}

		public Language(string code, string name)
		{
			this.Code	= code;
			this.Name	= name;
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	string			Code			{ get; set; }

		[JsonProperty]
		public	string			Name			{ get; set; }
        #endregion

        #region IEquatable
        public bool Equals(Language other)
		{
			return other != null &&
				(this.Code		== null ? other.Code		== null :this.Code.Equals(other.Code))	&&
				(this.Name		== null ? other.Name		== null :this.Name.Equals(other.Name));
		}
		#endregion
	}
}