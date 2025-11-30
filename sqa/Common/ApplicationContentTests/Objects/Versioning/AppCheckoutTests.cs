using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	[TestClass]
	public class AppCheckoutTests
	{
		#region AppCheckout

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_SetAllProperties()
		{
			const int appId = 10;
			const string mpk = "key1";
			DateTime timestamp = DateTime.UtcNow;
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			AppCheckout appCheckout = new AppCheckout();
			appCheckout.ApplicationID = appId;
			appCheckout.MembershipProviderKey = mpk;
			appCheckout.CheckoutTimestamp = timestamp;
			appCheckout.UserAgent = useragent;
			appCheckout.UserIPAddress = useripaddress;

			Assert.AreEqual(appId, appCheckout.ApplicationID);
			Assert.AreEqual(mpk, appCheckout.MembershipProviderKey);
			Assert.AreEqual(timestamp, appCheckout.CheckoutTimestamp);
			Assert.AreEqual(useragent, appCheckout.UserAgent);
			Assert.AreEqual(useripaddress, appCheckout.UserIPAddress);
		}

		/// <summary>
		/// Runner for testing AppCheckout.Equals
		/// </summary>
		/// <param name="item1">Must not be null.</param>
		/// <param name="item2"></param>
		void AppCheckout_Equals_Runner(AppCheckout item1, AppCheckout item2, bool expected)
		{
			Assert.IsNotNull(item1);
			Assert.AreEqual(expected, item1.Equals(item2));
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_True_IdenticalClass()
		{
			AppCheckout value = new AppCheckout();
			AppCheckout_Equals_Runner(value, value, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_True_UnassignedAppIdAndMPK()
		{
			AppCheckout item1 = new AppCheckout();
			AppCheckout item2 = new AppCheckout();
			AppCheckout_Equals_Runner(item1, item2, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_True_AssignedAppIdAndUnassignedMPK()
		{
			const int applicationId = 10;
			AppCheckout item1 = new AppCheckout()
			{
				ApplicationID = applicationId
			};
			AppCheckout item2 = new AppCheckout()
			{
				ApplicationID = applicationId
			};
			AppCheckout_Equals_Runner(item1, item2, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_True_UnassignedAppIdAndAssignedMPK()
		{
			const string mpk = "key";
			AppCheckout item1 = new AppCheckout()
			{
				MembershipProviderKey = mpk
			};
			AppCheckout item2 = new AppCheckout()
			{
				MembershipProviderKey = mpk
			};
			AppCheckout_Equals_Runner(item1, item2, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_True_AssignedAppIdAndMPK()
		{
			const int applicationId = 10;
			const string mpk = "key";
			AppCheckout item1 = new AppCheckout()
			{
				ApplicationID = applicationId,
				MembershipProviderKey = mpk
			};
			AppCheckout item2 = new AppCheckout()
			{
				ApplicationID = applicationId,
				MembershipProviderKey = mpk
			};
			AppCheckout_Equals_Runner(item1, item2, true);
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_False_AssignedAppIdAndUnassignedMPK()
		{
			const int applicationId1 = 10;
			const int applicationId2 = 11;
			AppCheckout item1 = new AppCheckout()
			{
				ApplicationID = applicationId1
			};
			AppCheckout item2 = new AppCheckout()
			{
				ApplicationID = applicationId2
			};
			AppCheckout_Equals_Runner(item1, item2, false);
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_False_UnassignedAppIdAndAssignedMPK()
		{
			const string mpk1 = "key1";
			const string mpk2 = "key2";
			AppCheckout item1 = new AppCheckout()
			{
				MembershipProviderKey = mpk1
			};
			AppCheckout item2 = new AppCheckout()
			{
				MembershipProviderKey = mpk2
			};
			AppCheckout_Equals_Runner(item1, item2, false);
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckout")]
		public void AppCheckout_Equals_False_AssignedAppIdAndMPK()
		{
			const int applicationId1 = 10;
			const int applicationId2 = 11;
			const string mpk1 = "key1";
			const string mpk2 = "key2";
			AppCheckout item1 = new AppCheckout()
			{
				ApplicationID = applicationId1,
				MembershipProviderKey = mpk1
			};
			AppCheckout item2 = new AppCheckout()
			{
				ApplicationID = applicationId2,
				MembershipProviderKey = mpk2
			};
			AppCheckout_Equals_Runner(item1, item2, false);
		}
		#endregion

	}
}
