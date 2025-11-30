using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions.ValueResolvers;
using Eliza.ElizaUsers.Core;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Extensions;
using System.Text.RegularExpressions;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.ValueResolvers
{
	/// <summary>
	/// Retrieves User values from a Eliza.ElizaUsers.Core.User object based on names defined in RetrievalDefinition.Retrieve.
	/// Retrieves System values.
	/// </summary>
	public class UserSourceValueResolver : IRetrieveFromValueResolver
	{
		public UserSourceValueResolver(User user)
		{
			if (user == null)
				throw new ArgumentNullException(nameof(user));
			this.User = user;
		}

		/// <summary>
		/// Data for this this.User.
		/// </summary>
		public User User { get; private set; }

		public string Resolve(RetrievableDefinition definition, IDefinitionValueResolver owner)
		{
			string value = null;

			switch (definition.RetrieveFrom)
			{
				// get the value from user data
				case RetrieveFrom.User:
					value = ResolveFromUser(definition);
					break;
				// get the value from ambient system data
				case RetrieveFrom.System:
					value = ResolveFromSystem(definition);
					break;
				// TODO: we are punting on Question and Internal retrievables for now -
				// the aren't needed for email apps.  rlane 11/11/16
				case RetrieveFrom.Question:
				case RetrieveFrom.Internal:
				case RetrieveFrom.UNKNOWN:
				default:
					break;
			}

			return value;			
		}

		/// <summary>
		/// Resolve from user
		/// Resolve a definition of type RetrievableDefinition from user properties
		/// </summary>
		/// <param name="retrievable">The RetrievableDefinition that specifies the user property to retrieve</param>
		/// <param name="user">The user whose data will be the source of the value</param>
		/// <returns>The resolved value</returns>
		internal virtual string ResolveFromUser(RetrievableDefinition retrievable)
		{
			bool found = false;
			string value = null;

			// fetch a value from the user properties based
			// on what the RetrievableDefinition tells us to fetch
			switch (retrievable.Retrieve)
			{
				case "User.EUserId":
					value = this.User.EUserId.ToString();
					break;
				case "User.MemberNumber":
					value = this.User.MemberNumber;
					found = true;
					break;
				case "User.FirstName":
					value = this.User.FirstName;
					found = true;
					break;
				case "User.LastName":
					value = this.User.LastName;
					found = true;
					break;
				case "User.DateOfBirth":
					value = this.User.DateOfBirth;
					found = true;
					break;
				case "User.Age":
					value = this.User.Age().ToString();
					found = true;
					break;
				case "User.PhoneNumber":
					value = this.User.PrimaryPhone();
					found = true;
					break;
				case "User.Address.StreetAddress1":
					value = this.User.Address.StreetAddress1;
					found = true;
					break;
				case "User.Address.StreetAddress2":
					value = this.User.Address.StreetAddress2;
					found = true;
					break;
				case "User.Address.City":
					value = this.User.Address.City;
					found = true;
					break;
				case "User.Address.State":
					value = this.User.Address.State;
					found = true;
					break;
				case "User.Address.ZipCode":
					value = this.User.Address.ZipCode;
					found = true;
					break;
				case "User.Address.Country":
					value = this.User.Address.Country;
					found = true;
					break;
				case "User.TimeShift":
					value = this.User.TimeShift().ToString();
					found = true;
					break;
				case "User.LineOfBusiness":
					value = this.User.LineOfBusiness;
					found = true;
					break;
				case "User.Gender":
					value = this.User.Gender;
					found = true;
					break;
				case "User.Status.MessageCount":
					value = this.User.Status.MessageCount.ToString();
					found = true;
					break;
				// not sure what to return for these - they have no implementation
				// in the ElizaUsersLib User class, only in the AppFramework version,
				// and we don't want to require the platform to include AppFramework.
				// TODO: figure out what to do with these.  11/14/16  rlane
				case "User.IsProxy":
				case "User.IsIdentified":
				// these aren't implemented directly in any User class -
				// in the AppFramework User class they are available from
				// the InfoFields collection, and are fetched by name (e.g.
				// "PopulationType") in the Nova Designer stuff.  
				// TODO: figure out what to do with these.  11/14/16  rlane
				case "User PopulationType":
				case "User PopulationSubType":
				case "User PhoneType":
				case "User Language":
					found = true;
					break;
				default:
					break;
			}

			// if we didn't find anything yet, see if it's an info field request
			if (!found)
			{
				// info field specifications arrive as "User.GetInfoNode(fieldname)"
				// use a regex to extract the field name
				Regex rxInfoFieldName = new Regex(@"^User.GetInfoNode\(""([a-zA-Z]+)""\)");
				Match match = rxInfoFieldName.Match(retrievable.Retrieve);

				if (match.Success && match.Groups.Count > 1)
				{
					// now look up the info field value using the name
					string infoFieldName = match.Groups[1].Value;
					int count = this.User.InfoFields.Count;
					for (int i = 0; i < count; i++)
					{
						if (this.User.InfoFields[i].FieldName == infoFieldName)
						{
							value = this.User.InfoFields[i].Value;
							break;
						}
					}
				}
			}

			return value;
		}

		/// <summary>
		/// Resolve from user
		/// Resolve a definition of type RetrievableDefinition from system properties
		/// </summary>
		/// <param name="retrievable">The RetrievableDefinition that specifies the property to retrieve</param>
		/// <param name="user">A user that provides a context for resolving the value</param>
		/// <returns>The resolved value</returns>
		internal virtual string ResolveFromSystem(RetrievableDefinition retrievable)
		{
			string value = null;

			// fetch the value from the ambient runtime environment
			// based on what the RetrievableDefinition tells us to get
			switch (retrievable.Retrieve)
			{
				// for time of day, we need the user's time shift value
				case "TimeOfDay":
					value = TimeOfDay();
					break;
				// date and time is just the ambient date and time
				case "DateAndTime":
					value = DateAndTime();
					break;
				case "CallType":
				case "InboundUserListCount":
				case "Extension.Telco.TollFree":
				default:
					break;
			}

			return value;
		}

		/// <summary>
		/// TimeOfDay
		/// Adjust the current time by the user's time shift, then compare to 
		/// a system-defined constant to evaluate as AM or PM
		/// </summary>
		/// <param name="user">The user whose time shift we use to adjust the current time</param>
		/// <returns>AM if the time-shift-adjusted current time is earlier than the constant, else PM</returns>
		internal string TimeOfDay()
		{
			string timeOfDay = "AM";
			if (DateTime.Now.Hour > (Constants.DefaultDayTimeTransition - this.User.TimeShift()))
				timeOfDay = "PM";
			return timeOfDay;
		}

		/// <summary>
		/// DateAndTime
		/// Get the current time in a format useful to the platform integration code
		/// </summary>
		/// <returns>Current time in format MM/dd/yyyy HH:mm:ss</returns>
		internal string DateAndTime()
		{
			return DateTime.Now.ToString("MM/dd/yyyy HH:mm:ss");
		}

	}
}
