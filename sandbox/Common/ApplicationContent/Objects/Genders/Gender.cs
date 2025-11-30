using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Genders
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Gender: IEquatable<Gender>
	{
		#region Constructor
		public Gender()
		{
			this.Name			= null;
		}

		public Gender(string name)
		{
			this.Name			= name;
		}
		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the voice talent name.
		/// </summary>
		/// <value>The prompt text.</value>
		[JsonProperty]
		public		string		Name			{ get; set; }
        #endregion

#region IEquatable
		public virtual bool Equals(Gender other)
		{
			return	(other != null && this.GetType() == other.GetType()																) &&
					(this.Name.Equals(other.Name)																					);
		}
#endregion
	}
}