using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Versioning
{
    /// <summary>
    /// Entity associated with the table: 'appversions'.
    /// </summary>
    /// <remarks>
    /// <para>Each application can have 0 or more of these. Each reflects a snapshot
    /// of the application and its modules at the time in the Created field.</para>
    /// </remarks>
    [JsonObject(MemberSerialization.OptIn)]
	public class AppVersion : IEquatable<AppVersion>
	{
		/// <summary>
		/// Instantiates this class without an ApplicationID specified.
		/// </summary>
		public AppVersion()
		{
			this.UserDisplayName = DefaultUserDisplayName;
		}

		/// <summary>
		/// Instantiates this class with an ApplicationID specified.
		/// </summary>
		public AppVersion(int applicationId) : this()
		{
			this.ApplicationID = applicationId;
		}

		public const string DefaultUserDisplayName = "[Unknown]";

		#region Properties
		/// <summary>
		/// The primary key value for this version record.
		/// </summary>
		[JsonProperty]
		public int ID { get; set; }

		/// <summary>
		/// The Application key associated with this version record.
		/// </summary>
		[JsonProperty]
		public int ApplicationID { get; set; }

		/// <summary>
		/// A unique number within the versions of each Application,
		/// starting at 1 and incremented.
		/// </summary>
		/// <remarks>
		/// <para>To get this value, use the 'nextval' stored proc,
		/// passing in a string built upon the ApplicationID like this:
		/// SELECT nextval('versionnumber_seq_' + applicationId)</para>
		/// </remarks>
		[JsonProperty]
		public int VersionNumber { get; set; }

		/// <summary>
		/// Datetime of when the record was created. In UTC.
		/// </summary>
		/// <remarks>
		/// <para>This provides the actual "version number". Newer versions
		/// have newer creation dates.</para>
		/// </remarks>
		[JsonProperty]
		public DateTime Created { get; set; }

		/// <summary>
		/// The display name of the user who created this version
		/// (via check in).
		/// </summary>
		/// <remarks>
		/// <para>We have elected not to store a MembershipProviderKey
		/// and locate the user name. The stored Display Name works
		/// until there is a name change in the Membership provider database.
		/// In that case, we've agreed to let the user see old and new names,
		/// and searches require them to include both.
		/// This also helps if a user is deleted from the MembershipProvider.
		/// </para>
		/// </remarks>
		/// <value>
		/// <para>Defaults to "[Unknown]".</para>
		/// </value>
		[JsonProperty]
		public string UserDisplayName { get; set; }

		/// <summary>
		/// Key to the ReleaseState record.
		/// </summary>
		[JsonProperty]
		public int ReleaseStateID { get; set; }

		/// <summary>
		/// Optional details about this version.
		/// </summary>
		[JsonProperty]
		public string Description { get; set; }
		/// <summary>
		/// Datetime of when the record was restored over live. In UTC.
		/// </summary>
		/// <value>When null, it has not been restored.</value>
		[JsonProperty]
		public DateTime? Restored { get; set; }

		/// <summary>
		/// The Json representation of Application, including modules.
		/// </summary>
		/// <remarks>
		/// <para>Changed by setting the Application property in addition
		/// to using the SETTER here.</para>
		/// </remarks>
		/// <value>
		/// <para>When null, the field should NOT be saved. Only save when a string 
		/// (including empty string) is established.</para>
		/// </value>
		[JsonProperty]
		public string ApplicationJson
		{
			get { return _applicationJson;  }
			set
			{
				_applicationJson = value;
				_application = _applicationJson != null ?
					BasicSerializer.DeserializeFromJson<CompleteApplication>(_applicationJson) :
					null;
			}
		}
		private string _applicationJson;

		/// <summary>
		/// The Application that was captured. It includes the modules.
		/// </summary>
		/// <remarks>
		/// <para>This is associated with the applicationjson column of the AppVersions table.
		/// It is deserialized json.</para>
		/// <para>Changed by setting the ApplicationJson property in addition
		/// to using the SETTER here.</para>
		/// </remarks>
		/// <value>
		/// <para>When null, the field should NOT be saved. Only save when an object is established.</para>
		/// </value>
		[JsonIgnore]
		public CompleteApplication Application
		{
			get { return _application; }
			set
			{
				_application = value;
				_applicationJson = _application != null ?
					BasicSerializer.SerializeToJson<CompleteApplication>(_application) :
					null;
			}
		}
		private CompleteApplication _application;

        /// <summary>
        /// Creates the Application property value loaded with data for
        /// the ApplicationID.
        /// </summary>
        public void CaptureApplication(CompleteApplication completeApplication)
        {
            this.Application = completeApplication;
        }

        #endregion

        public bool Equals(AppVersion other)
		{
			bool result = (other != null) &&
				(this.GetType() == other.GetType()) &&
				(this.ApplicationID == other.ApplicationID) &&
				(this.VersionNumber == other.VersionNumber) &&
				(this.Created == other.Created) &&
				(this.UserDisplayName == other.UserDisplayName) &&
				(this.ReleaseStateID == other.ReleaseStateID) &&
				(this.Description == other.Description) &&
				(this.ApplicationJson == other.ApplicationJson) &&
				(this.Restored == other.Restored);

			return result;
		}
	}
}
