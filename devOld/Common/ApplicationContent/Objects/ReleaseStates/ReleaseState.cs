using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ReleaseStates
{
	/// <summary>
	/// Class ReleaseState.
	/// </summary>
	[JsonObject(MemberSerialization.OptIn)]
	public class ReleaseState : IEquatable<ReleaseState>
	{
		#region Constructor
		/// <summary>
		/// Initializes a new instance of the <see cref="ReleaseState"/> class.
		/// </summary>
		/// <param name="name">The name.</param>
		public ReleaseState()
		{
			this.Id = 0;
			this.Name = null;
		}
		
		/// <summary>
		/// Initializes a new instance of the <see cref="ReleaseState"/> class.
		/// </summary>
		/// <param name="name">The name.</param>
		public ReleaseState(int id, string name)
		{
			this.Id = id;
			this.Name = name;
		}

		#endregion Constructor

		#region Properties
		/// <summary>
		/// Gets the release state id.
		/// </summary>
		/// <value>Primary key</value>
		[JsonProperty]
		public int Id { get; set; }

		/// <summary>
		/// Gets or sets the release state name.
		/// </summary>
		/// <value>The release state name</value>
		[JsonProperty]
		public string Name { get; set; }

		/// <summary>
		/// Records do not get deleted. They get marked deleted
		/// and are removed from list queries. This allows
		/// keeping the ID of a deleted release state in the Application.ReleaseStateId.
		/// </summary>
		[JsonProperty]
		public bool Deleted { get; set; }

        #endregion

        #region IEquatable
        public bool Equals(ReleaseState other)
		{
			return other != null && 
					(this.Id == other.Id) &&
				(this.Name == null ? other.Name == null : this.Name.Equals(other.Name)) &&
					 (this.Deleted != other.Deleted);
		}
		#endregion

	}
}
