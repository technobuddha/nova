using System;
using System.Collections.Generic;
using System.Runtime.Serialization;
using System.ServiceModel;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Versioning
{
	/// <summary>
	/// Interface for using the Versioning API related to Check out and check in.
	/// Conforms with WCF.
	/// </summary>
	[ServiceContract]
	public interface ICheckOutAPI
	{

		/// <summary>
		/// Checks out the application for the current logged in user.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>When true, check out succeeded. When false, 
		/// the user is not checked out.</returns>
		[OperationContract]
		CheckOutResult CheckOut(int applicationId);

		/// <summary>
		/// Checks in the application for the current logged in user.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, a version is still created
		/// because we can create versions without release states.</param>
		/// <param name="description">Description about the new version.</param>
		/// <returns>When true, the check in succeeded. 
		/// When false, the user was not checked out and cannot continue.</returns>
		[OperationContract]
		bool CheckIn(int applicationId, int releaseStateId, string description);

		/// <summary>
		/// Ensures the application has no one checked out.
		/// Does not use the current logged in user, but instead
		/// the one already checked out.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, a version is still created
		/// because we can create versions without release states.</param>
		/// <returns>When true, successfully checked in. When false, either failed to check in
		/// or there was nothing to check in.</returns>
		[OperationContract]
		bool ForceCheckIn(int applicationId, int releaseStateId);

		/// <summary>
		/// Determines if the application has a check out,
		/// regardless of the user.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>When true, it is checked out.</returns>
		[OperationContract]
		CheckOutResult GetCheckOutState(int applicationId);

		/// <summary>
		/// Gets details about the state of checkout for an application.
		/// </summary>
		/// <remarks>
		/// <para>If checked out, it provides the UserName and CheckoutTimestamp.</para>
		/// </remarks>
		/// <param name="applicationId"></param>
		/// <returns>The CheckoutDetailsResult object. Its IsCheckedOut property
		/// determines if it is checked out.</returns>
		[OperationContract]
		CheckoutDetailsResult GetCheckOutDetails(int applicationId);
	}

	/// <summary>
	/// Interface for using the Versioning API related to managing versions.
	/// Conforms with WCF.
	/// </summary>
	[ServiceContract]
	public interface IVersioningAPI : ICheckOutAPI
	{
		/// <summary>
		/// Creates a new AppVersion entity based on the live application and modules data. 
		/// </summary>
		/// <remarks>
		/// <para></para>
		/// </remarks>
		/// <param name="applicationId">The application for which to capture the version.</param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, a version is still created
		/// because we can create versions without release states.</param>
		/// <param name="description">The description to associate with the version.</param>
		/// <returns>The record ID of the newly created AppVersion.</returns>
		[OperationContract]
		int NewVersion(int applicationId, int releaseStateId, string description);

		/// <summary>
		/// Returns a list of all versions for the give application, either
		/// in descending or ascending order.
		/// </summary>
		/// <param name="applicationId">The application id whose versions are requested.</param>
		/// <param name="ascending">When false, use descending order, which is date newest
		/// to oldest. When true, use ascending order.</param>
		/// <param name="includeCurrent">When true, include the current version,
		/// which is not an actual AppVersion. So it is created on the fly
		/// and has an AppVersionId of 0.</param>
		/// <returns>The list of AppVersions.</returns>
		[OperationContract]
		IList<AppVersion> ListVersions(int applicationId, bool ascending, IncludeCurrentVersion includeCurrent);

		/// <summary>
		/// Returns the AppVersion for the given ID.
		/// </summary>
		/// <param name="appVersionId"></param>
		/// <param name="lightweight">When false, include the Json representation of 
		/// the CompleteApplication. When true, omit CompleteApplication.</param>
		/// <returns></returns>
		[OperationContract]
		AppVersion GetVersion(int appVersionId, bool lightweight);

		/// <summary>
		/// Replaces the "current version" Application and its modules with data from the
		/// AppVersion record specified.
		/// </summary>
		/// <remarks>
		/// <para>Does nothing if the "current version" application is checked out.
		/// It will check out that "current version" application while replacing to ensure
		/// others cannot edit it. It is checked in once completed.</para>
		/// <para>The entire Application and Module records can be overwritten verbatim
		/// as the version data contains the original primary key IDs.</para>
		/// <para>A new version is created from the live data before it is overwritten.</para>
		/// <para>Assumes that Modules previously deleted that are to be restored
		/// exist so that overwriting unhides them.</para>
		/// </remarks>
		/// <param name="appVersionId">The key to the AppVersion record to restore.</param>
		/// <param name="reason">A reason for replacing the live data.</param>
		/// <returns>When true, the process was successful.
		/// When false, usually it means that check out failed.</returns>
		[OperationContract]
		bool ReplaceCurrentVersion(int appVersionId, string reason);

		/// <summary>
		/// Returns the next version number that will be assigned
		/// to a new version.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>Version number.</returns>
		[OperationContract]
		int PeekNextVersionNumber(int applicationId);

		[OperationContract]
		int GetCurrentVersionNumber(int applicationId);

		/// <summary>
		/// Compares the content of two versions using the EntityVersionComparison system.
		/// </summary>
		/// <remarks>
		/// <para>Its results are a tree that includes differences and unchanged elements,
		/// useful to build a complete representation of the data.</para>
		/// </remarks>
		/// <param name="earlierAppVersionId">The ID of an AppVersion record
		/// that represents the earlier of the two versions.</param>
		/// <param name="laterAppVersionId">The ID of an AppVersion record
		/// that represents the later of the two versions. Pass 0 to
		/// request "current version", which gets its data from the Application record,
		/// instead of an AppVersion record.</param>
		/// <returns>A representation of differences and unchanged elements
		/// as generated by the EntityVersionComparison system.</returns>
		[OperationContract]
		System.ServiceModel.Channels.Message CompareVersions(int earlierAppVersionId, int laterAppVersionId);

	}

	/// <summary>
	/// Results of the GetCheckOutDetails function
	/// </summary>
	[Serializable]
	[DataContract]
	public class CheckoutDetailsResult
	{
		/// <summary>
		/// Determines if the app is checked out.
		/// </summary>
		[DataMember]
		public bool IsCheckedOut { get; set; }

		/// <summary>
		/// The actual user membership provider key, encoded as a string.
		/// </summary>
		[DataMember]
		public string MembershipProviderKey { get; set; }

		/// <summary>
		/// Assigned to the user name associated with the checkout.
		/// </summary>
		[DataMember]
		public string UserName { get; set; }

		/// <summary>
		/// Assigned to the checkedout timestamp associated with the checkout,
		/// in UTC.
		/// </summary>
		[DataMember]
		public DateTime CheckedOutTimestamp { get; set; }

		/// <summary>
		/// When true, the data has changed since check out.
		/// </summary>
		/// <remarks>
		/// <para>Set to true when Application.LastModified > CheckedOutTimestamp</para>
		/// </remarks>
		[DataMember]
		public bool ChangedSinceCheckout { get; set; }
	}

	/// <summary>
	/// Used by Versioning.ListVersions to determine if it creates
	/// an AppVersion representing live data.
	/// </summary>
	public enum IncludeCurrentVersion
	{
		/// <summary>
		/// Don't create a current version
		/// </summary>
		No,
		/// <summary>
		/// Always create a current version.
		/// </summary>
		Yes,
		/// <summary>
		/// Create the version if its LastModified date is newer than the latest version.
		/// </summary>
		Newer
	}
}
