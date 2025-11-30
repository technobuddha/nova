using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
//using Eliza.CloudX.ElizaUsers.ElizaUsersLib.Core;
using Eliza.ElizaUsers.Core;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Extensions
{
	/// <summary>
	/// UserExtensions
	/// These basically duplicate the methods that class Eliza.AppFramework.Core.User adds to
	/// Eliza.CloudX.ElizaUsers.ElizaUserLib.Core.User, as found in the User.cs file in AFW-Nova 
	/// project AppFramework.
	/// </summary>
	public static class UserExtensions
	{
		/// <summary>
		/// Age
		/// The user's age in years.  Computed from date of birth.
		/// </summary>
		/// <param name="user">The user whose age we want to know.</param>
		/// <returns>The user's age in years</returns>
		public static int Age(this UserBase user)
		{
			int years = 0;

			DateTime birthDate;
			if (DateTime.TryParse(user.DateOfBirth, out birthDate))
				birthDate = DateTime.SpecifyKind(birthDate, DateTimeKind.Local);

			years = DateTime.Now.Year - birthDate.Year;
			if (years < 0) years = 0;

			birthDate = birthDate.AddYears(years);

			if (DateTime.Now.CompareTo(birthDate) < 0)
			{
				if (years > 0)
				{
					years--;
				}
			}

			return years;
		}

		/// <summary>
		/// TimeShift
		/// Get the time shift from GMT for this user, adjusted for 
		/// the timezone shift of wherever we are running
		/// </summary>
		/// <param name="user">The user whose GMT timeshift we should use</param>
		/// <returns>The net GMT timeshift</returns>
		public static int TimeShift(this UserBase user)
		{
			// get the user's time zone offset relative to GMT
			TimeSpan userOffset = new TimeSpan(user.GmtTimeshift, 0, 0);
			// subtract the time zone offset of wherever it is we are running
			userOffset = userOffset.Subtract(TimeZone.CurrentTimeZone.GetUtcOffset(DateTime.Now));
			// if we're in DST, subtract one additional hour
			if (TimeZone.CurrentTimeZone.IsDaylightSavingTime(DateTime.Now))
				userOffset = userOffset.Subtract(new TimeSpan(1, 0, 0));
			// return the number of hours
			return userOffset.Hours;
		}

		/// <summary>
		/// PrimaryPhone
		/// Get the primary phone number for the user
		/// This will always be the first phone from the user's phone list
		/// </summary>
		/// <param name="user">The user whose primary phone number we want</param>
		/// <returns>The primary phone number</returns>
		public static string PrimaryPhone(this UserBase user)
		{
			string number = string.Empty;
			if (user.PhoneCollection.Count > 0)
			{
				number = user.PhoneCollection[0].Number;
			}
			return number;
		}
	}
}
