using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Versioning
{
	/// <summary>
	/// Entity associated with the table: 'appcheckout'.
	/// </summary>
	/// <remarks>
	/// <para>Each application may have 0 or 1 of these. They are created
	/// for the application the first time requested.</para>
	/// <para>It maintains the state of checkout, and associates the state
	/// with a user identified by their membership provider key (which is
	/// data external to our database).</para>
	/// <para>When the application is checked out, the MembershipProviderKey
	/// is assigned. When not checked out, that column is null.</para>
	/// <para>The CheckoutTimestamp, UserAgent, and userIPAddress are all
	/// captured during checkout and serve as helpful data for validating
	/// an attempt to open an already checked out app by the same user.</para>
	/// </remarks>
	[JsonObject(MemberSerialization.OptIn)]
	public class AppCheckout : IEquatable<AppCheckout>
	{
		public AppCheckout()
		{

		}

		#region Properties
		[JsonProperty]
		public int ApplicationID { get; set; }

		/// <summary>
		/// MembershipProviderKeys are defined externally by 
		/// a MembershipProvider. The ActiveDirectoryMembershipProvider
		/// publicly uses an object to represent its key, but it has
		/// a way to convert that into a string and back.
		/// </summary>
		/// <remarks>
		/// <para>Use System.Security.Principle.SecurityIdentifier to 
		/// handle ActiveDirectory keys. Its Value property converts to a string.
		/// </para>
		/// </remarks>
		[JsonProperty]
		public string MembershipProviderKey { get; set; }

		/// <summary>
		/// Datetime of when the checkout was issued in or null if none. In UTC.
		/// </summary>
		[JsonProperty]
		public DateTime CheckoutTimestamp { get; set; }

		/// <summary>
		/// User agent from the browser when the check out was issued
		/// and updated if a user resumes a checkout.
		/// </summary>
		[JsonProperty]
		public string UserAgent { get; set; }

		/// <summary>
		/// IP address from the browser when the check out was issued
		/// and updated if a user resumes a checkout.
		/// </summary>
		[JsonProperty]
		public string UserIPAddress { get; set; }

		/// <summary>
		/// Indicates a checkout exists when true.
		/// </summary>
		public bool IsCheckedOut { get { return this.MembershipProviderKey != null; } }

		#endregion

		public bool Equals(AppCheckout other)
		{
			bool result = (other != null) &&
				(this.GetType() == other.GetType()) &&
				(this.ApplicationID == other.ApplicationID);
			if (result)
				result = (this.MembershipProviderKey != null) ? 
					this.MembershipProviderKey.Equals(other.MembershipProviderKey) : 
					(other.MembershipProviderKey == null);
			return result;
		}
	}
}
