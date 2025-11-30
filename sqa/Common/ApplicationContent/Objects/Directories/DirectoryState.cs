using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Directories
{
	[JsonObject(MemberSerialization.OptIn)]
	public class DirectoryState: IEquatable<DirectoryState>
	{
		#region Constructor
		public DirectoryState
		(	bool		opened		= false,
			bool		disabled	= false,
			bool		selected	= false
		)
		{
			this.Opened		= opened;
			this.Disabled	= disabled;
			this.Selected	= selected;
		}
		#endregion

		#region Properties
		[JsonProperty(PropertyName="opened")]
		public	bool				Opened					{ get; set; }

		[JsonProperty(PropertyName="disabled")]
		public	bool				Disabled				{ get; set; }

		[JsonProperty(PropertyName="selected")]
		public	bool				Selected				{ get; set; }
		#endregion

		#region IEquatable
		public bool Equals(DirectoryState other)
		{
			return	(other != null								) &&
					(this.GetType() == other.GetType()			) &&
					(this.Opened.Equals(other.Opened)			) &&
					(this.Disabled.Equals(other.Disabled)		) &&
					(this.Selected.Equals(other.Selected)		);
		}
		#endregion
	}
}
